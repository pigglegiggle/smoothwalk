'use client';

import React from 'react';
import Link from 'next/link';
import { Layout, Space, Typography } from 'antd';

const footerLinks = [
  { label: 'Overview', href: '/' },
  { label: 'Map', href: '/map' },
  { label: 'Report', href: '/report' },
  { label: 'Dashboard', href: '/dashboard' },
];

export default function Footer() {
  return (
    <Layout.Footer className="app-footer">
      <div className="app-footer__inner">
        <Space size={16} wrap className="app-footer__nav">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href} className="app-footer__link">
              {link.label}
            </Link>
          ))}
        </Space>
        <Typography.Text type="secondary" className="app-footer__copy">
          © 2026 SmoothWalk · Bangkok sidewalk accessibility tracker
        </Typography.Text>
      </div>
    </Layout.Footer>
  );
}
