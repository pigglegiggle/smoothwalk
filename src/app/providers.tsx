'use client';

import React from 'react';
import { App as AntApp, ConfigProvider } from 'antd';
import type { ThemeConfig } from 'antd';

const smoothWalkTheme: ThemeConfig = {
  token: {
    colorPrimary: '#2563eb',
    colorInfo: '#2563eb',
    colorSuccess: '#16a34a',
    colorWarning: '#d97706',
    colorError: '#dc2626',
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',
    colorBgLayout: '#f6f7f9',
    colorTextBase: '#111827',
    colorBorder: '#d9dee7',
    borderRadius: 8,
    fontFamily:
      'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  components: {
    Alert: {
      borderRadiusLG: 8,
    },
    Button: {
      borderRadius: 8,
      controlHeight: 38,
      fontWeight: 600,
    },
    Card: {
      borderRadiusLG: 8,
      headerBg: '#ffffff',
      boxShadowTertiary: '0 1px 2px rgba(16, 24, 40, 0.04)',
    },
    Descriptions: {
      itemPaddingBottom: 12,
    },
    Form: {
      itemMarginBottom: 18,
      labelColor: '#374151',
      labelFontSize: 13,
    },
    Layout: {
      bodyBg: '#f6f7f9',
      headerBg: '#ffffff',
    },
    Menu: {
      activeBarBorderWidth: 0,
      itemBorderRadius: 8,
      horizontalLineHeight: '62px',
    },
    Modal: {
      borderRadiusLG: 8,
    },
    Segmented: {
      itemSelectedBg: '#ffffff',
    },
    Statistic: {
      titleFontSize: 12,
    },
    Table: {
      headerBg: '#f9fafb',
      headerColor: '#4b5563',
      rowHoverBg: '#f8fafc',
    },
    Tag: {
      borderRadiusSM: 999,
    },
  },
};

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider theme={smoothWalkTheme}>
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
