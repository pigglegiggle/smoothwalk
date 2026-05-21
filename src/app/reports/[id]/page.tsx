'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Image,
  Result,
  Row,
  Segmented,
  Skeleton,
  Space,
  Statistic,
  Tag,
  Timeline,
  Typography,
} from 'antd';
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { getReportById, isSupabaseConfigured, updateReportStatus } from '@/lib/reports';
import type { Report } from '@/types/report';

const { Paragraph, Text, Title } = Typography;

const fallbackImage =
  'https://images.unsplash.com/photo-1596280424566-f14d8f07b1d9?auto=format&fit=crop&q=80&w=800';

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

export default function ReportDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [report, setReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReport() {
      if (!id) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getReportById(id);
        if (data) {
          setReport(data);
        } else {
          setErrorMsg('This report does not exist.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Failed to load report details.');
      } finally {
        setIsLoading(false);
      }
    }

    loadReport();
  }, [id]);

  const timelineItems = useMemo(() => {
    if (!report) return [];

    return [
      {
        color: 'green',
        dot: <CheckCircleOutlined />,
        children: (
          <Space orientation="vertical" size={0}>
            <Text strong>Reported</Text>
            <Text type="secondary">Case created</Text>
          </Space>
        ),
      },
      {
        color: report.status === 'reviewing' || report.status === 'fixed' ? 'gold' : 'gray',
        dot: <ClockCircleOutlined />,
        children: (
          <Space orientation="vertical" size={0}>
            <Text strong>Reviewing</Text>
            <Text type="secondary">Assessment by operations team</Text>
          </Space>
        ),
      },
      {
        color: report.status === 'fixed' ? 'green' : 'gray',
        dot: <ToolOutlined />,
        children: (
          <Space orientation="vertical" size={0}>
            <Text strong>Fixed</Text>
            <Text type="secondary">Marked as resolved</Text>
          </Space>
        ),
      },
    ];
  }, [report]);

  const handleStatusChange = async (newStatus: Report['status']) => {
    if (!id || !report || newStatus === report.status) return;
    setIsUpdating(true);
    setUpdateError(null);
    try {
      const updated = await updateReportStatus(id, newStatus);
      setReport(updated);
    } catch (err) {
      console.error(err);
      setUpdateError('Could not update this report status.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-shell">
        <Card>
          <Skeleton active paragraph={{ rows: 12 }} />
        </Card>
      </div>
    );
  }

  if (errorMsg || !report) {
    return (
      <div className="page-shell">
        <Result
          status="404"
          title="Report not found"
          subTitle={errorMsg || 'The selected report could not be loaded.'}
          extra={
            <Link href="/map">
              <Button type="primary" icon={<ArrowLeftOutlined />}>
                Back to map
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <Space orientation="vertical" size={20} style={{ width: '100%' }}>
        <Link href="/map">
          <Button icon={<ArrowLeftOutlined />}>Back to map</Button>
        </Link>

        <div className="page-header" style={{ marginBottom: 0 }}>
          <div className="page-header__content">
            <Space wrap style={{ marginBottom: 10 }}>
              <Tag>{report.category}</Tag>
              {statusTag(report.status)}
              {!isSupabaseConfigured() && <Tag color="blue">Demo data</Tag>}
            </Space>
            <Title level={1} style={{ marginBottom: 8 }}>
              {report.title}
            </Title>
            <Paragraph type="secondary" style={{ fontSize: 16, marginBottom: 0 }}>
              {report.location_name}
            </Paragraph>
          </div>
        </div>

        <Row gutter={[16, 16]} align="top">
          <Col xs={24} lg={16}>
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <Row gutter={[16, 16]}>
                <Col xs={12} md={6}>
                  <Card className="metric-card">
                    <Statistic title="Priority" value={report.priority_score} styles={{ content: { color: severityColor(report.severity) } }} />
                  </Card>
                </Col>
                <Col xs={12} md={6}>
                  <Card className="metric-card">
                    <Statistic title="Severity" value={report.severity} suffix="/5" />
                  </Card>
                </Col>
                <Col xs={12} md={6}>
                  <Card className="metric-card">
                    <Statistic title="Impact" value={report.accessibility_impact} suffix="/5" />
                  </Card>
                </Col>
                <Col xs={12} md={6}>
                  <Card className="metric-card">
                    <Statistic title="Location" value={report.location_importance} suffix="/5" />
                  </Card>
                </Col>
              </Row>

              <Card title="Details">
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="Description">
                    {report.description || 'No additional description provided.'}
                  </Descriptions.Item>
                  <Descriptions.Item
                    label={
                      <Space>
                        <EnvironmentOutlined />
                        Coordinates
                      </Space>
                    }
                  >
                    {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
                  </Descriptions.Item>
                  <Descriptions.Item
                    label={
                      <Space>
                        <CalendarOutlined />
                        Reported
                      </Space>
                    }
                  >
                    {new Date(report.created_at).toLocaleString()}
                  </Descriptions.Item>
                  <Descriptions.Item label="Last updated">
                    {new Date(report.updated_at).toLocaleString()}
                  </Descriptions.Item>
                  <Descriptions.Item label="Report count">{report.report_count}</Descriptions.Item>
                </Descriptions>
              </Card>

              <Row gutter={[16, 16]}>
                <Col xs={24} md={12}>
                  <Card title="Current photo">
                    <Image
                      src={report.image_url || fallbackImage}
                      alt={report.title}
                      width="100%"
                      height={260}
                      style={{ objectFit: 'cover', borderRadius: 8 }}
                    />
                  </Card>
                </Col>
                <Col xs={24} md={12}>
                  <Card title="Resolved photo">
                    {report.status === 'fixed' ? (
                      <Image
                        src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=800"
                        alt="Resolved sidewalk"
                        width="100%"
                        height={260}
                        style={{ objectFit: 'cover', borderRadius: 8 }}
                      />
                    ) : (
                      <Result
                        icon={<ClockCircleOutlined />}
                        title="Not fixed yet"
                        subTitle="A resolved photo can be added after the issue is marked fixed."
                      />
                    )}
                  </Card>
                </Col>
              </Row>
            </Space>
          </Col>

          <Col xs={24} lg={8}>
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <Card title="Status">
                <Space orientation="vertical" size={16} style={{ width: '100%' }}>
                  {updateError && <Alert showIcon type="error" title={updateError} />}
                  <Segmented
                    block
                    disabled={isUpdating}
                    value={report.status}
                    onChange={(value) => handleStatusChange(value as Report['status'])}
                    options={[
                      { label: 'Reported', value: 'reported' },
                      { label: 'Reviewing', value: 'reviewing' },
                      { label: 'Fixed', value: 'fixed' },
                    ]}
                  />
                  {isUpdating && <Text type="secondary">Updating status...</Text>}
                </Space>
              </Card>

              <Card title="Lifecycle">
                <Timeline items={timelineItems} />
              </Card>
            </Space>
          </Col>
        </Row>
      </Space>
    </div>
  );
}
