'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Alert,
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Skeleton,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { TableProps } from 'antd';
import {
  CheckCircleOutlined,
  FireOutlined,
  FolderOpenOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import { getReports, isSupabaseConfigured } from '@/lib/reports';
import type { Report } from '@/types/report';

const { Paragraph, Text, Title } = Typography;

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

function densityClass(count: number) {
  if (count === 0) return 'density-cell density-cell--empty';
  if (count === 1) return 'density-cell density-cell--low';
  if (count === 2) return 'density-cell density-cell--medium';
  return 'density-cell density-cell--high';
}

export default function DashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadReports() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getReports();
        setReports(data);
      } catch (err) {
        console.error(err);
        setErrorMsg('Failed to load dashboard metrics.');
      } finally {
        setIsLoading(false);
      }
    }

    loadReports();
  }, []);

  const metrics = useMemo(() => {
    const total = reports.length;
    const active = reports.filter((report) => report.status !== 'fixed').length;
    const highPriority = reports.filter((report) => report.priority_score >= 60).length;
    const fixed = reports.filter((report) => report.status === 'fixed').length;
    const avgPriority = total
      ? Math.round(reports.reduce((sum, report) => sum + report.priority_score, 0) / total)
      : 0;

    return {
      total,
      active,
      highPriority,
      fixed,
      fixedRate: total ? Math.round((fixed / total) * 100) : 0,
      avgPriority,
    };
  }, [reports]);

  const categoryRows = useMemo(() => {
    const counts = reports.reduce<Record<string, number>>((acc, report) => {
      acc[report.category] = (acc[report.category] ?? 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(([category, count]) => ({
        category,
        count,
        percent: reports.length ? Math.round((count / reports.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [reports]);

  const heatmapGrid = useMemo(() => {
    const grid = Array.from({ length: 25 }, () => 0);
    reports.forEach((report) => {
      const row = Math.max(0, Math.min(4, Math.floor((13.8 - report.latitude) / 0.02)));
      const col = Math.max(0, Math.min(4, Math.floor((report.longitude - 100.5) / 0.02)));
      if (report.status !== 'fixed') {
        grid[row * 5 + col] += 1;
      }
    });
    return grid;
  }, [reports]);

  const priorityReports = useMemo(
    () => [...reports].sort((a, b) => b.priority_score - a.priority_score).slice(0, 10),
    [reports]
  );

  const columns: TableProps<Report>['columns'] = [
    {
      title: 'Issue',
      key: 'issue',
      render: (_, report) => (
        <Space orientation="vertical" size={0}>
          <Link href={`/reports/${report.id}`} className="table-title-link">
            {report.title}
          </Link>
          <Text type="secondary">{report.location_name}</Text>
        </Space>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      responsive: ['md'],
    },
    {
      title: 'Severity',
      dataIndex: 'severity',
      key: 'severity',
      width: 110,
      render: (severity: number) => (
        <Tag color={severityColor(severity)}>
          {severity}/5
        </Tag>
      ),
      sorter: (a, b) => a.severity - b.severity,
    },
    {
      title: 'Priority',
      dataIndex: 'priority_score',
      key: 'priority_score',
      width: 110,
      render: (score: number) => <Text strong>{score}</Text>,
      sorter: (a, b) => a.priority_score - b.priority_score,
      defaultSortOrder: 'descend',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: Report['status']) => statusTag(status),
    },
  ];

  return (
    <div className="page-shell page-shell--wide">
      <div className="page-header">
        <div className="page-header__content">
          <Title level={1} style={{ marginBottom: 8 }}>
            Dashboard
          </Title>
          <Paragraph type="secondary" style={{ fontSize: 16, marginBottom: 0 }}>
            Operational metrics for prioritizing sidewalk accessibility fixes across Bangkok.
          </Paragraph>
        </div>
      </div>

      <Space orientation="vertical" size={20} style={{ width: '100%' }}>
        {!isSupabaseConfigured() && (
          <Alert
            showIcon
            type="info"
            title="Demo mode"
            description="Dashboard metrics are calculated from local seed data until Supabase is configured."
          />
        )}

        {errorMsg && <Alert showIcon type="error" title={errorMsg} />}

        {isLoading ? (
          <Card>
            <Skeleton active paragraph={{ rows: 10 }} />
          </Card>
        ) : (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} lg={6}>
                <Card className="metric-card">
                  <Statistic title="Total reports" value={metrics.total} prefix={<FolderOpenOutlined />} />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card className="metric-card">
                  <Statistic
                    title="Active issues"
                    value={metrics.active}
                    prefix={<FireOutlined />}
                    styles={{ content: { color: '#dc2626' } }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card className="metric-card">
                  <Statistic
                    title="Fixed"
                    value={metrics.fixed}
                    suffix={`(${metrics.fixedRate}%)`}
                    prefix={<CheckCircleOutlined />}
                    styles={{ content: { color: '#16a34a' } }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card className="metric-card">
                  <Statistic title="Average priority" value={metrics.avgPriority} prefix={<RiseOutlined />} />
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} lg={14}>
                <Card title="Category distribution">
                  <Space orientation="vertical" size={14} style={{ width: '100%' }}>
                    {categoryRows.map((row) => (
                      <div key={row.category}>
                        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                          <Text>{row.category}</Text>
                          <Text type="secondary">
                            {row.count} reports · {row.percent}%
                          </Text>
                        </Space>
                        <Progress percent={row.percent} showInfo={false} strokeColor="#2563eb" />
                      </div>
                    ))}
                    {categoryRows.length === 0 && <Empty description="No categories yet" />}
                  </Space>
                </Card>
              </Col>
              <Col xs={24} lg={10}>
                <Card title="Active density grid">
                  <div className="density-grid">
                    {heatmapGrid.map((count, index) => (
                      <div key={index} className={densityClass(count)} title={`${count} active reports`}>
                        {count || ''}
                      </div>
                    ))}
                  </div>
                  <Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>
                    A compact 5x5 summary of active reports in central Bangkok. Use the map for exact
                    locations.
                  </Paragraph>
                </Card>
              </Col>
            </Row>

            <Card title="Top priority reports">
              <Table
                rowKey="id"
                columns={columns}
                dataSource={priorityReports}
                pagination={false}
                locale={{ emptyText: <Empty description="No reports yet" /> }}
                scroll={{ x: 760 }}
              />
            </Card>
          </>
        )}
      </Space>
    </div>
  );
}
