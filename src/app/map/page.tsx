'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import 'leaflet/dist/leaflet.css';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Image,
  Row,
  Segmented,
  Select,
  Skeleton,
  Space,
  Statistic,
  Tag,
  Typography,
} from 'antd';
import {
  CalendarOutlined,
  EnvironmentOutlined,
  FilterOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { getReports, isSupabaseConfigured } from '@/lib/reports';
import type { Report } from '@/types/report';
import type { LayerGroup, Map as LeafletMap, Marker as LeafletMarker } from 'leaflet';

type LeafletModule = typeof import('leaflet');

const { Paragraph, Text, Title } = Typography;

const BANGKOK_CENTER: [number, number] = [13.7563, 100.545];
const fallbackImage =
  'https://images.unsplash.com/photo-1596280424566-f14d8f07b1d9?auto=format&fit=crop&q=80&w=800';

const statusOptions = [
  { label: 'All', value: 'all' },
  { label: 'Reported', value: 'reported' },
  { label: 'Reviewing', value: 'reviewing' },
  { label: 'Fixed', value: 'fixed' },
];

function statusTag(status: Report['status']) {
  const colorByStatus: Record<Report['status'], string> = {
    reported: 'red',
    reviewing: 'gold',
    fixed: 'green',
  };

  return <Tag color={colorByStatus[status]}>{status}</Tag>;
}

function severityColor(severity: number) {
  if (severity >= 4) return '#dc2626';
  if (severity === 3) return '#d97706';
  return '#16a34a';
}

export default function MapPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState<'priority' | 'newest'>('priority');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const [mapContainer, setMapContainer] = useState<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerLayerRef = useRef<LayerGroup | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const markerByReportIdRef = useRef<Record<string, LeafletMarker>>({});

  useEffect(() => {
    async function loadReports() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getReports();
        setReports(data);
        setSelectedReport(data[0] ?? null);
      } catch (err) {
        console.error(err);
        setErrorMsg('Could not fetch reports for the map.');
      } finally {
        setIsLoading(false);
      }
    }

    loadReports();
  }, []);

  const categoriesList = useMemo(
    () => ['all', ...Array.from(new Set(reports.map((report) => report.category)))],
    [reports]
  );

  const filteredReports = useMemo(
    () =>
      reports.filter((report) => {
        const categoryMatch = selectedCategory === 'all' || report.category === selectedCategory;
        const statusMatch = selectedStatus === 'all' || report.status === selectedStatus;
        return categoryMatch && statusMatch;
      }),
    [reports, selectedCategory, selectedStatus]
  );

  const sortedReports = useMemo(
    () =>
      [...filteredReports].sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return b.priority_score - a.priority_score;
      }),
    [filteredReports, sortBy]
  );

  const activeReport = useMemo(() => {
    if (selectedReport && sortedReports.some((report) => report.id === selectedReport.id)) {
      return selectedReport;
    }

    return sortedReports[0] ?? null;
  }, [selectedReport, sortedReports]);

  useEffect(() => {
    if (isLoading || errorMsg || !mapContainer || mapRef.current) return;

    let isMounted = true;

    async function initializeMap() {
      const leaflet = await import('leaflet');
      if (!isMounted || !mapContainer) return;

      leafletRef.current = leaflet;

      const map = leaflet.map(mapContainer, {
        center: BANGKOK_CENTER,
        zoom: 12,
        minZoom: 11,
        maxZoom: 18,
        scrollWheelZoom: true,
        zoomControl: false,
      });

      leaflet.control.zoom({ position: 'bottomright' }).addTo(map);
      leaflet
        .tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
        .addTo(map);

      mapRef.current = map;
      markerLayerRef.current = leaflet.layerGroup().addTo(map);
      setIsMapReady(true);

      window.setTimeout(() => map.invalidateSize(), 150);
    }

    initializeMap();

    return () => {
      isMounted = false;
      setIsMapReady(false);
      markerLayerRef.current = null;
      markerByReportIdRef.current = {};
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      leafletRef.current = null;
    };
  }, [errorMsg, isLoading, mapContainer]);

  useEffect(() => {
    const map = mapRef.current;
    const markerLayer = markerLayerRef.current;
    const leaflet = leafletRef.current;

    if (!isMapReady || !map || !markerLayer || !leaflet) return;

    markerLayer.clearLayers();
    markerByReportIdRef.current = {};

    sortedReports.forEach((report) => {
      const severityClass =
        report.severity >= 4 ? 'is-high' : report.severity === 3 ? 'is-medium' : 'is-low';

      const marker = leaflet.marker([report.latitude, report.longitude], {
        icon: leaflet.divIcon({
          className: 'smoothwalk-marker',
          html: `<span class="smoothwalk-marker-dot ${severityClass}"><span class="smoothwalk-marker-number">${report.severity}</span></span>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        }),
        riseOnHover: true,
      });

      const tooltip = document.createElement('span');
      tooltip.textContent = report.title;
      marker.bindTooltip(tooltip, {
        direction: 'top',
        offset: [0, -12],
        opacity: 0.95,
      });

      marker.on('click', () => {
        setSelectedReport(report);
        map.panTo([report.latitude, report.longitude], { animate: true });
      });

      marker.addTo(markerLayer);
      markerByReportIdRef.current[report.id] = marker;
    });

    if (sortedReports.length === 1) {
      map.setView([sortedReports[0].latitude, sortedReports[0].longitude], 15);
    } else if (sortedReports.length > 1) {
      const bounds = leaflet.latLngBounds(
        sortedReports.map((report) => [report.latitude, report.longitude] as [number, number])
      );
      map.fitBounds(bounds.pad(0.18), { maxZoom: 14 });
    } else {
      map.setView(BANGKOK_CENTER, 12);
    }
  }, [isMapReady, sortedReports]);

  useEffect(() => {
    if (!isMapReady) return;

    Object.entries(markerByReportIdRef.current).forEach(([reportId, marker]) => {
      const markerElement = marker.getElement()?.querySelector('.smoothwalk-marker-dot');
      markerElement?.classList.toggle('is-selected', reportId === activeReport?.id);
    });
  }, [activeReport?.id, isMapReady, sortedReports]);

  return (
    <div className="page-shell page-shell--wide">
      <div className="page-header">
        <div className="page-header__content">
          <Title level={1} style={{ marginBottom: 8 }}>
            Bangkok map
          </Title>
          <Paragraph type="secondary" style={{ fontSize: 16, marginBottom: 0 }}>
            Real OpenStreetMap tiles with reported accessibility barriers pinned by priority.
          </Paragraph>
        </div>
        {!isSupabaseConfigured() && (
          <Tag color="blue" style={{ marginTop: 8 }}>
            Demo data
          </Tag>
        )}
      </div>

      <Row gutter={[16, 16]} align="top">
        <Col xs={24} lg={5}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card
              title={
                <Space>
                  <FilterOutlined />
                  Filters
                </Space>
              }
            >
              <Space orientation="vertical" size={14} style={{ width: '100%' }}>
                <div>
                  <Text strong>Category</Text>
                  <Select
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                    options={categoriesList.map((category) => ({
                      value: category,
                      label: category === 'all' ? 'All categories' : category,
                    }))}
                    style={{ width: '100%', marginTop: 6 }}
                  />
                </div>
                <div>
                  <Text strong>Status</Text>
                  <Select
                    value={selectedStatus}
                    onChange={setSelectedStatus}
                    options={statusOptions}
                    style={{ width: '100%', marginTop: 6 }}
                  />
                </div>
                <div>
                  <Text strong>Sort</Text>
                  <Segmented
                    block
                    value={sortBy}
                    onChange={(value) => setSortBy(value as 'priority' | 'newest')}
                    options={[
                      { label: 'Priority', value: 'priority' },
                      { label: 'Newest', value: 'newest' },
                    ]}
                    style={{ marginTop: 6 }}
                  />
                </div>
                <Statistic title="Visible reports" value={sortedReports.length} />
              </Space>
            </Card>

            <Card title="Legend">
              <Space orientation="vertical" size={10}>
                <Space>
                  <span className="smoothwalk-marker-dot is-high" style={{ height: 18, width: 18 }} />
                  <Text>Severity 4-5</Text>
                </Space>
                <Space>
                  <span className="smoothwalk-marker-dot is-medium" style={{ height: 18, width: 18 }} />
                  <Text>Severity 3</Text>
                </Space>
                <Space>
                  <span className="smoothwalk-marker-dot is-low" style={{ height: 18, width: 18 }} />
                  <Text>Severity 1-2</Text>
                </Space>
              </Space>
            </Card>
          </Space>
        </Col>

        <Col xs={24} lg={12}>
          {isLoading ? (
            <Card>
              <Skeleton active paragraph={{ rows: 14 }} />
            </Card>
          ) : errorMsg ? (
            <Alert showIcon type="error" message="Map error" description={errorMsg} />
          ) : (
            <div className="map-shell">
              <div
                ref={setMapContainer}
                className="map-shell__canvas"
                aria-label="Interactive OpenStreetMap of accessibility reports in Bangkok"
              />
              <div className="map-shell__label">OpenStreetMap · Bangkok</div>
              {sortedReports.length === 0 && (
                <div className="map-empty-state">
                  <Empty description="No reports match these filters" />
                </div>
              )}
            </div>
          )}
        </Col>

        <Col xs={24} lg={7}>
          {activeReport ? (
            <Card
              cover={
                <Image
                  src={activeReport.image_url || fallbackImage}
                  alt={activeReport.title}
                  height={220}
                  width="100%"
                  style={{ objectFit: 'cover' }}
                />
              }
              actions={[
                <Link key="details" href={`/reports/${activeReport.id}`}>
                  Inspect <RightOutlined />
                </Link>,
              ]}
            >
              <Space orientation="vertical" size={14} style={{ width: '100%' }}>
                <Space wrap>
                  <Tag color={severityColor(activeReport.severity)}>
                    Severity {activeReport.severity}/5
                  </Tag>
                  {statusTag(activeReport.status)}
                </Space>

                <div>
                  <Text type="secondary">{activeReport.category}</Text>
                  <Title level={4} style={{ margin: '4px 0 0' }}>
                    {activeReport.title}
                  </Title>
                </div>

                <Paragraph type="secondary" ellipsis={{ rows: 3 }}>
                  {activeReport.description || 'No description provided.'}
                </Paragraph>

                <Descriptions column={1} size="small">
                  <Descriptions.Item
                    label={
                      <Space>
                        <EnvironmentOutlined />
                        Location
                      </Space>
                    }
                  >
                    {activeReport.location_name}
                  </Descriptions.Item>
                  <Descriptions.Item
                    label={
                      <Space>
                        <CalendarOutlined />
                        Reported
                      </Space>
                    }
                  >
                    {new Date(activeReport.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </Descriptions.Item>
                </Descriptions>

                <Row gutter={[12, 12]}>
                  <Col span={12}>
                    <Card size="small">
                      <Statistic title="Priority" value={activeReport.priority_score} />
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card size="small">
                      <Statistic title="Reports" value={activeReport.report_count} />
                    </Card>
                  </Col>
                </Row>

                <Link href={`/reports/${activeReport.id}`}>
                  <Button block type="primary" icon={<RightOutlined />}>
                    Open details
                  </Button>
                </Link>
              </Space>
            </Card>
          ) : (
            <Card>
              <Empty description="Select a pin to see details" />
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
}
