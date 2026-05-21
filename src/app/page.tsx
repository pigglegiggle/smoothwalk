'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Skeleton,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { TableProps } from 'antd';
import { DashboardOutlined, EnvironmentOutlined, PlusOutlined, WarningOutlined } from '@ant-design/icons';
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

function priorityColor(score: number) {
  if (score >= 80) return '#dc2626';
  if (score >= 50) return '#d97706';
  return '#2563eb';
}

export default function OverviewPage() {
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
        setErrorMsg('Could not load overview data.');
      } finally {
        setIsLoading(false);
      }
    }

    loadReports();
  }, []);

  const stats = useMemo(() => {
    const total = reports.length;
    const open = reports.filter((report) => report.status !== 'fixed').length;
    const highPriority = reports.filter((report) => report.priority_score >= 60).length;
    const fixed = reports.filter((report) => report.status === 'fixed').length;

    return {
      total,
      open,
      highPriority,
      fixedRate: total ? Math.round((fixed / total) * 100) : 0,
    };
  }, [reports]);

  const priorityReports = useMemo(
    () => [...reports].sort((a, b) => b.priority_score - a.priority_score).slice(0, 5),
    [reports]
  );

  const columns: TableProps<Report>['columns'] = [
    {
      title: 'Issue',
      dataIndex: 'title',
      key: 'title',
      render: (_, report) => (
        <Space orientation="vertical" size={0}>
          <Link href={`/reports/${report.id}`} className="table-title-link">
            {report.title}
          </Link>
          <Text type="secondary" ellipsis>
            {report.location_name}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority_score',
      key: 'priority_score',
      width: 110,
      render: (score: number) => (
        <Text strong style={{ color: priorityColor(score) }}>
          {score}
        </Text>
      ),
      sorter: (a, b) => a.priority_score - b.priority_score,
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
    <div className="page-shell">
      <div className="page-header">
        <div className="page-header__content">
          <Title level={1} style={{ marginBottom: 8 }}>
            SmoothWalk
          </Title>
          <Paragraph type="secondary" style={{ fontSize: 16, marginBottom: 0 }}>
            A clean operating view for Bangkok sidewalk reports: map issues, file new cases,
            and decide what needs attention first.
          </Paragraph>
        </div>
        <div className="page-header__actions">
          <Link href="/map">
            <Button size="large" icon={<EnvironmentOutlined />}>
              Open map
            </Button>
          </Link>
          <Link href="/report">
            <Button size="large" type="primary" icon={<PlusOutlined />}>
              New report
            </Button>
          </Link>
        </div>
      </div>

      <Space orientation="vertical" size={20} style={{ width: '100%' }}>
        {!isSupabaseConfigured() && (
          <Alert
            showIcon
            type="info"
            title="Demo data is active"
            description="Supabase environment variables are not configured locally, so the app is using built-in Bangkok seed reports."
          />
        )}

        {errorMsg && <Alert showIcon type="error" title={errorMsg} />}

        {isLoading ? (
          <Card>
            <Skeleton active paragraph={{ rows: 8 }} />
          </Card>
        ) : (
          <>
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12} lg={6}>
                <Card className="metric-card">
                  <Statistic title="Total reports" value={stats.total} />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card className="metric-card">
                  <Statistic title="Open issues" value={stats.open} styles={{ content: { color: '#dc2626' } }} />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card className="metric-card">
                  <Statistic
                    title="High priority"
                    value={stats.highPriority}
                    prefix={<WarningOutlined />}
                    styles={{ content: { color: '#d97706' } }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card className="metric-card">
                  <Statistic title="Fixed rate" value={stats.fixedRate} suffix="%" styles={{ content: { color: '#16a34a' } }} />
                </Card>
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} lg={15}>
                <Card
                  title="Priority queue"
                  extra={
                    <Link href="/dashboard">
                      <Button type="link" icon={<DashboardOutlined />}>
                        Dashboard
                      </Button>
                    </Link>
                  }
                >
                  <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={priorityReports}
                    pagination={false}
                    locale={{ emptyText: <Empty description="No reports yet" /> }}
                    scroll={{ x: 520 }}
                  />
                </Card>
              </Col>
              <Col xs={24} lg={9}>
                <Card title="Main actions">
                  <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                    <Link href="/report">
                      <Button block type="primary" icon={<PlusOutlined />}>
                        File a sidewalk report
                      </Button>
                    </Link>
                    <Link href="/map">
                      <Button block icon={<EnvironmentOutlined />}>
                        Review Bangkok map
                      </Button>
                    </Link>
                    <Link href="/dashboard">
                      <Button block icon={<DashboardOutlined />}>
                        Compare categories and status
                      </Button>
                    </Link>
                  </Space>
                  <Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>
                    The home screen now stays minimal: no sales page, just the current workload and
                    the three paths people actually use.
                  </Paragraph>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Space>
    </div>
  );
}
