'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button, Drawer, Layout, Menu, Space, Typography } from 'antd';
import {
  DashboardOutlined,
  EnvironmentOutlined,
  HomeOutlined,
  MenuOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons';

const navItems = [
  { key: '/', label: 'Overview', href: '/', icon: <HomeOutlined /> },
  { key: '/map', label: 'Map', href: '/map', icon: <EnvironmentOutlined /> },
  { key: '/report', label: 'Report', href: '/report', icon: <PlusCircleOutlined /> },
  {
    key: '/dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    icon: <DashboardOutlined />,
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const selectedKey = useMemo(() => {
    if (pathname === '/') return '/';
    return navItems.find((item) => pathname.startsWith(item.key) && item.key !== '/')?.key ?? '/';
  }, [pathname]);

  const menuItems = navItems.map((item) => ({
    key: item.key,
    icon: item.icon,
    label: (
      <Link href={item.href} onClick={() => setDrawerOpen(false)}>
        {item.label}
      </Link>
    ),
  }));

  return (
    <Layout.Header className="app-header">
      <div className="app-header__inner">
        <Link href="/" className="app-brand" aria-label="SmoothWalk overview">
          <span className="app-brand__mark">
            <EnvironmentOutlined />
          </span>
          <Space orientation="vertical" size={0}>
            <Typography.Text strong className="app-brand__name">
              SmoothWalk
            </Typography.Text>
            <Typography.Text type="secondary" className="app-brand__meta">
              Bangkok accessibility ops
            </Typography.Text>
          </Space>
        </Link>

        <Menu
          className="app-nav app-nav--desktop"
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={menuItems}
        />

        <Space className="app-header__actions">
          <Button className="app-mobile-button" icon={<MenuOutlined />} onClick={() => setDrawerOpen(true)} />
          <Link href="/report" className="app-report-action">
            <Button type="primary" icon={<PlusCircleOutlined />}>
              New report
            </Button>
          </Link>
        </Space>
      </div>

      <Drawer
        title="SmoothWalk"
        placement="right"
        styles={{ wrapper: { width: 300 } }}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Menu mode="vertical" selectedKeys={[selectedKey]} items={menuItems} />
      </Drawer>
    </Layout.Header>
  );
}
