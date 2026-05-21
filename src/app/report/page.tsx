'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Form,
  Image,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Slider,
  Space,
  Statistic,
  Typography,
  Upload,
} from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import {
  AimOutlined,
  CalculatorOutlined,
  CheckCircleOutlined,
  EnvironmentOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import confetti from 'canvas-confetti';
import { createReport, uploadReportImage } from '@/lib/reports';
import type { ReportInput } from '@/types/report';

const { Paragraph, Text, Title } = Typography;
const { TextArea } = Input;

const CATEGORIES = [
  'Broken sidewalk',
  'Dangerous ramp',
  'Missing ramp',
  'Missing handrail',
  'Bus stop without seating',
  'Blocked walkway',
  'Poor lighting',
  'Unsafe crossing',
  'Uneven surface',
  'Other',
];

const BANGKOK_DEMO_LOCATIONS = [
  { name: 'Siam Square', lat: 13.7456, lng: 100.5342, loc: 'Siam Square, Pathum Wan' },
  { name: 'BTS Asok', lat: 13.7371, lng: 100.5604, loc: 'BTS Asok Intersection, Sukhumvit' },
  { name: 'Ari', lat: 13.7797, lng: 100.5447, loc: 'Phahonyothin Soi 7, Ari' },
  { name: 'Silom', lat: 13.7285, lng: 100.5348, loc: 'Silom Road near BTS Sala Daeng' },
];

const sliderMarks = {
  1: '1',
  2: '2',
  3: '3',
  4: '4',
  5: '5',
};

const fallbackImage =
  'https://images.unsplash.com/photo-1596280424566-f14d8f07b1d9?auto=format&fit=crop&q=80&w=800';

export default function ReportPage() {
  const router = useRouter();
  const { message } = App.useApp();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [severity, setSeverity] = useState(3);
  const [accessibilityImpact, setAccessibilityImpact] = useState(3);
  const [locationImportance, setLocationImportance] = useState(3);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const livePriorityScore = severity * accessibilityImpact * locationImportance;

  const priorityTone = useMemo(() => {
    if (livePriorityScore >= 80) return { label: 'Critical', color: '#dc2626' };
    if (livePriorityScore >= 50) return { label: 'High', color: '#d97706' };
    return { label: 'Normal', color: '#2563eb' };
  }, [livePriorityScore]);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
  };

  const uploadFileList: UploadFile[] = imageFile
    ? [
        {
          uid: 'selected-image',
          name: imageFile.name,
          status: 'done',
        },
      ]
    : [];

  const uploadProps: UploadProps = {
    accept: 'image/*',
    fileList: uploadFileList,
    maxCount: 1,
    beforeUpload: (file) => {
      if (imagePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      return false;
    },
    onRemove: () => {
      removeImage();
      return true;
    },
    showUploadList: {
      showPreviewIcon: false,
    },
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      message.warning('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setLocationName('Detected current location');
        message.success('Location detected.');
      },
      () => {
        message.error('Could not detect location. You can use a Bangkok preset or enter coordinates.');
      }
    );
  };

  const selectDemoLocation = (demo: (typeof BANGKOK_DEMO_LOCATIONS)[number]) => {
    setLatitude(demo.lat.toString());
    setLongitude(demo.lng.toString());
    setLocationName(demo.loc);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Please enter a short issue title.');
      setIsSubmitting(false);
      return;
    }
    if (!locationName.trim()) {
      setErrorMsg('Please enter a location description.');
      setIsSubmitting(false);
      return;
    }
    if (!latitude || !longitude || Number.isNaN(Number(latitude)) || Number.isNaN(Number(longitude))) {
      setErrorMsg('Please enter valid latitude and longitude coordinates.');
      setIsSubmitting(false);
      return;
    }

    try {
      const imageUrl = imageFile ? await uploadReportImage(imageFile) : fallbackImage;
      const input: ReportInput = {
        title: title.trim(),
        category,
        description: description.trim() || undefined,
        location_name: locationName.trim(),
        latitude: Number(latitude),
        longitude: Number(longitude),
        severity,
        accessibility_impact: accessibilityImpact,
        location_importance: locationImportance,
        image_url: imageUrl,
      };

      const result = await createReport(input);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.62 } });
      setCreatedId(result.id);
      setShowSuccessModal(true);
    } catch (err) {
      console.error(err);
      setErrorMsg(err instanceof Error ? err.message : 'Could not save this report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div className="page-header__content">
          <Title level={1} style={{ marginBottom: 8 }}>
            New report
          </Title>
          <Paragraph type="secondary" style={{ fontSize: 16, marginBottom: 0 }}>
            Capture one sidewalk problem with enough detail for review: what happened, where it is,
            and how severe it feels.
          </Paragraph>
        </div>
      </div>

      <Row gutter={[20, 20]} align="top">
        <Col xs={24} lg={16}>
          <Card>
            {errorMsg && (
              <Alert
                showIcon
                type="error"
                title={errorMsg}
                style={{ marginBottom: 20 }}
              />
            )}

            <Form layout="vertical" onSubmitCapture={handleSubmit} requiredMark={false}>
              <Row gutter={[16, 0]}>
                <Col xs={24} md={14}>
                  <Form.Item label="Issue title" required>
                    <Input
                      size="large"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="Broken sidewalk in front of bus stop"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={10}>
                  <Form.Item label="Category" required>
                    <Select
                      size="large"
                      value={category}
                      onChange={setCategory}
                      options={CATEGORIES.map((item) => ({ value: item, label: item }))}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="Description">
                <TextArea
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Add the practical detail: who cannot pass, when it is worst, and any immediate danger."
                />
              </Form.Item>

              <Card size="small" title="Location" style={{ marginBottom: 18 }}>
                <Space wrap style={{ marginBottom: 14 }}>
                  <Button icon={<AimOutlined />} onClick={detectLocation}>
                    Detect my location
                  </Button>
                  {BANGKOK_DEMO_LOCATIONS.map((demo) => (
                    <Button key={demo.name} onClick={() => selectDemoLocation(demo)}>
                      {demo.name}
                    </Button>
                  ))}
                </Space>

                <Row gutter={[16, 0]}>
                  <Col xs={24}>
                    <Form.Item label="Location description" required>
                      <Input
                        value={locationName}
                        onChange={(event) => setLocationName(event.target.value)}
                        prefix={<EnvironmentOutlined />}
                        placeholder="Sukhumvit Soi 21 near MRT Exit 1"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item label="Latitude" required>
                      <InputNumber
                        stringMode
                        controls={false}
                        value={latitude || null}
                        onChange={(value) => setLatitude(value === null ? '' : String(value))}
                        placeholder="13.7456"
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item label="Longitude" required>
                      <InputNumber
                        stringMode
                        controls={false}
                        value={longitude || null}
                        onChange={(value) => setLongitude(value === null ? '' : String(value))}
                        placeholder="100.5342"
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Card>

              <Card size="small" title="Scoring" style={{ marginBottom: 18 }}>
                <Row gutter={[24, 8]}>
                  <Col xs={24} lg={8}>
                    <Form.Item label={`Severity: ${severity}/5`}>
                      <Slider min={1} max={5} marks={sliderMarks} value={severity} onChange={setSeverity} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} lg={8}>
                    <Form.Item label={`Accessibility impact: ${accessibilityImpact}/5`}>
                      <Slider
                        min={1}
                        max={5}
                        marks={sliderMarks}
                        value={accessibilityImpact}
                        onChange={setAccessibilityImpact}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} lg={8}>
                    <Form.Item label={`Location importance: ${locationImportance}/5`}>
                      <Slider
                        min={1}
                        max={5}
                        marks={sliderMarks}
                        value={locationImportance}
                        onChange={setLocationImportance}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Card>

              <Form.Item label="Photo">
                <Upload.Dragger {...uploadProps}>
                  <p className="ant-upload-drag-icon">
                    <UploadOutlined />
                  </p>
                  <p className="ant-upload-text">Drop an image here or click to browse</p>
                  <p className="ant-upload-hint">One photo is enough. The report will still work without one.</p>
                </Upload.Dragger>
              </Form.Item>

              {imagePreview && (
                <div className="report-image-frame" style={{ marginBottom: 18 }}>
                  <Image src={imagePreview} alt="Selected obstacle preview" width="100%" height={260} style={{ objectFit: 'cover' }} />
                </div>
              )}

              <Button
                block
                type="primary"
                size="large"
                htmlType="submit"
                icon={<PlusOutlined />}
                loading={isSubmitting}
              >
                Submit report
              </Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={
              <Space>
                <CalculatorOutlined />
                Priority score
              </Space>
            }
            style={{ position: 'sticky', top: 88 }}
          >
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <Statistic
                title={priorityTone.label}
                value={livePriorityScore}
                styles={{ content: { color: priorityTone.color, fontSize: 48 } }}
              />
              <Text type="secondary">
                Calculated as severity x accessibility impact x location importance. Scores 60+
                are treated as high-priority in the dashboard.
              </Text>
              <Row gutter={[12, 12]}>
                <Col span={8}>
                  <Card size="small">
                    <Statistic title="Severity" value={severity} suffix="/5" />
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small">
                    <Statistic title="Impact" value={accessibilityImpact} suffix="/5" />
                  </Card>
                </Col>
                <Col span={8}>
                  <Card size="small">
                    <Statistic title="Place" value={locationImportance} suffix="/5" />
                  </Card>
                </Col>
              </Row>
            </Space>
          </Card>
        </Col>
      </Row>

      <Modal
        open={showSuccessModal}
        title={
          <Space>
            <CheckCircleOutlined style={{ color: '#16a34a' }} />
            Report submitted
          </Space>
        }
        onCancel={() => setShowSuccessModal(false)}
        footer={[
          createdId && (
            <Button key="detail" onClick={() => router.push(`/reports/${createdId}`)}>
              View details
            </Button>
          ),
          <Button key="map" type="primary" onClick={() => router.push('/map')}>
            Open map
          </Button>,
        ]}
      >
        <Paragraph>
          The report was saved with a priority score of <Text strong>{livePriorityScore}</Text>.
        </Paragraph>
      </Modal>
    </div>
  );
}
