"use client";

import type { ReactNode } from "react";
import {
  Button,
  Card,
  Col,
  Empty,
  Rate,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  BookOutlined,
  CommentOutlined,
  FileTextOutlined,
  FormOutlined,
  HistoryOutlined,
  MailOutlined,
  ReloadOutlined,
  RightOutlined,
  StarOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from "@ant-design/icons";
import { type CommentItem, type VideoCommentGroup, useGetCommentsQuery } from "@/store/features/commentsApi";
import { type CourseItem, useGetCoursesQuery } from "@/store/features/coursesApi";
import { type EnquiryItem, useGetEnquiriesQuery } from "@/store/features/enquiriesApi";
import { type NotesItem, useGetNotesListQuery } from "@/store/features/notesApi";
import { type TestimonialItem, useGetTestimonialsQuery } from "@/store/features/testimonialsApi";
import { type TestItem, useGetTestsQuery } from "@/store/features/testsApi";
import { type UserItem, useGetUsersQuery } from "@/store/features/usersApi";
import { type VideoItem, useGetVideosQuery } from "@/store/features/videosApi";
import { type WatchHistoryItem, useGetWatchHistoryQuery } from "@/store/features/watchHistoryApi";
import { formatWatchDuration } from "./WatchHistory";

const { Title, Text } = Typography;

const OVERVIEW_LIMIT = 5;

const extractList = <T,>(payload: unknown, keys: string[]): T[] => {
  if (Array.isArray(payload)) {
    return payload as T[];
  }
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const record = payload as Record<string, unknown>;
  for (const key of keys) {
    if (Array.isArray(record[key])) {
      return record[key] as T[];
    }
  }

  if (record.data && typeof record.data === "object" && !Array.isArray(record.data)) {
    const nested = record.data as Record<string, unknown>;
    for (const key of keys) {
      if (Array.isArray(nested[key])) {
        return nested[key] as T[];
      }
    }
  }

  return [];
};

const extractTotal = (payload: unknown, fallbackLength: number): number => {
  if (Array.isArray(payload)) {
    return payload.length;
  }
  if (!payload || typeof payload !== "object") {
    return fallbackLength;
  }

  const record = payload as Record<string, unknown>;
  if (typeof record.total === "number") {
    return record.total;
  }
  if (typeof record.count === "number") {
    return record.count;
  }

  if (record.data && typeof record.data === "object" && !Array.isArray(record.data)) {
    const nested = record.data as Record<string, unknown>;
    if (typeof nested.total === "number") {
      return nested.total;
    }
    if (typeof nested.count === "number") {
      return nested.count;
    }
  }

  return fallbackLength;
};

const formatDateShort = (value?: string) => {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

const formatDateTimeShort = (value?: string) => {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

interface OverviewSectionCardProps<T extends object> {
  title: string;
  icon: ReactNode;
  total: number;
  loading: boolean;
  dataSource: T[];
  columns: ColumnsType<T>;
  rowKey: string | ((record: T) => string);
  emptyText: string;
  onShowMore: () => void;
}

function OverviewSectionCard<T extends object>({
  title,
  icon,
  total,
  loading,
  dataSource,
  columns,
  rowKey,
  emptyText,
  onShowMore,
}: OverviewSectionCardProps<T>) {
  return (
    <Card
      size="small"
      style={{ borderRadius: 10, height: "100%" }}
      title={
        <Space size={8}>
          <span style={{ color: "#C88A26" }}>{icon}</span>
          <span>{title}</span>
          <Tag color="default">{total}</Tag>
        </Space>
      }
      extra={
        <Button type="link" size="small" onClick={onShowMore} style={{ paddingInline: 0 }}>
          Show more <RightOutlined />
        </Button>
      }
    >
      {dataSource.length === 0 && !loading ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} />
      ) : (
        <Table<T>
          rowKey={rowKey}
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          size="small"
          pagination={false}
          scroll={{ x: true }}
        />
      )}
    </Card>
  );
}

interface DashboardOverviewProps {
  readonly onNavigate: (menuKey: string) => void;
}

export default function DashboardOverview({ onNavigate }: DashboardOverviewProps) {
  const usersQuery = useGetUsersQuery({ page: 1, limit: OVERVIEW_LIMIT });
  const coursesQuery = useGetCoursesQuery({ page: 1, limit: OVERVIEW_LIMIT });
  const videosQuery = useGetVideosQuery({ page: 1, limit: OVERVIEW_LIMIT });
  const notesQuery = useGetNotesListQuery({ page: 1, limit: OVERVIEW_LIMIT });
  const testsQuery = useGetTestsQuery({ page: 1, limit: OVERVIEW_LIMIT });
  const enquiriesQuery = useGetEnquiriesQuery({ page: 1, limit: OVERVIEW_LIMIT });
  const commentsQuery = useGetCommentsQuery({ page: 1, limit: OVERVIEW_LIMIT });
  const testimonialsQuery = useGetTestimonialsQuery({ page: 1, limit: OVERVIEW_LIMIT });
  const watchHistoryQuery = useGetWatchHistoryQuery({ page: 1, limit: OVERVIEW_LIMIT });

  const users = extractList<UserItem>(usersQuery.data, ["users", "data", "items", "results"]).slice(
    0,
    OVERVIEW_LIMIT,
  );
  const usersTotal = extractTotal(usersQuery.data, users.length);

  const courses = extractList<CourseItem>(coursesQuery.data, ["courses", "data", "items", "results"]).slice(
    0,
    OVERVIEW_LIMIT,
  );
  const coursesTotal = extractTotal(coursesQuery.data, courses.length);

  const videos = (videosQuery.data?.data ?? []).slice(0, OVERVIEW_LIMIT);
  const videosTotal = videosQuery.data?.total ?? videos.length;

  const notes = (notesQuery.data?.data ?? []).slice(0, OVERVIEW_LIMIT);
  const notesTotal = notesQuery.data?.total ?? notes.length;

  const tests = (testsQuery.data?.tests ?? []).slice(0, OVERVIEW_LIMIT);
  const testsTotal = testsQuery.data?.total ?? tests.length;

  const enquiries = (enquiriesQuery.data?.enquiries ?? []).slice(0, OVERVIEW_LIMIT);
  const enquiriesTotal = enquiriesQuery.data?.total ?? enquiries.length;

  const commentGroups = (commentsQuery.data?.videos ?? []).slice(0, OVERVIEW_LIMIT);
  const commentsTotal = commentsQuery.data?.total ?? commentGroups.length;

  const testimonials = extractList<TestimonialItem>(testimonialsQuery.data, [
    "testimonials",
    "data",
    "items",
    "results",
  ]).slice(0, OVERVIEW_LIMIT);
  const testimonialsTotal = extractTotal(testimonialsQuery.data, testimonials.length);

  const watchHistories = (watchHistoryQuery.data?.records ?? []).slice(0, OVERVIEW_LIMIT);
  const watchHistoryTotal = watchHistoryQuery.data?.total ?? watchHistories.length;

  const isRefreshing =
    usersQuery.isFetching ||
    coursesQuery.isFetching ||
    videosQuery.isFetching ||
    notesQuery.isFetching ||
    testsQuery.isFetching ||
    enquiriesQuery.isFetching ||
    commentsQuery.isFetching ||
    testimonialsQuery.isFetching ||
    watchHistoryQuery.isFetching;

  const handleRefreshAll = () => {
    usersQuery.refetch();
    coursesQuery.refetch();
    videosQuery.refetch();
    notesQuery.refetch();
    testsQuery.refetch();
    enquiriesQuery.refetch();
    commentsQuery.refetch();
    testimonialsQuery.refetch();
    watchHistoryQuery.refetch();
  };

  const kpiCards = [
    { key: "4", label: "Users", total: usersTotal, icon: <UserOutlined /> },
    { key: "9", label: "Courses", total: coursesTotal, icon: <BookOutlined /> },
    { key: "2", label: "Videos", total: videosTotal, icon: <VideoCameraOutlined /> },
    { key: "3", label: "Notes", total: notesTotal, icon: <FileTextOutlined /> },
    { key: "8", label: "MCQ Tests", total: testsTotal, icon: <FormOutlined /> },
    { key: "10", label: "Enquiries", total: enquiriesTotal, icon: <MailOutlined /> },
    { key: "6", label: "Commented Videos", total: commentsTotal, icon: <CommentOutlined /> },
    { key: "7", label: "Testimonials", total: testimonialsTotal, icon: <StarOutlined /> },
    { key: "11", label: "Watch Sessions", total: watchHistoryTotal, icon: <HistoryOutlined /> },
  ];

  const userColumns: ColumnsType<UserItem> = [
    {
      title: "Name",
      key: "name",
      render: (_, record) => (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Text strong>{record.name || "-"}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.email || record.mobile || "-"}
          </Text>
        </div>
      ),
    },
    {
      title: "Class",
      key: "class",
      render: (_, record) => (record.class ? <Tag>{record.class}</Tag> : <Text type="secondary">-</Text>),
    },
    {
      title: "Status",
      key: "status",
      align: "right",
      render: (_, record) => {
        const active = (record.isActive ?? record.IsActive) !== false;
        return <Tag color={active ? "green" : "red"}>{active ? "Active" : "Blocked"}</Tag>;
      },
    },
  ];

  const courseColumns: ColumnsType<CourseItem> = [
    {
      title: "Course",
      key: "courseName",
      render: (_, record) => (
        <Text strong>{record.courseName || record.title || record.name || "-"}</Text>
      ),
    },
    {
      title: "Access",
      key: "accessType",
      render: (_, record) => (
        <Tag color={record.accessType === "paid" ? "gold" : "green"}>
          {(record.accessType || "free").toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Price",
      key: "price",
      align: "right",
      render: (_, record) =>
        record.accessType === "paid" && record.price != null ? `₹${record.price}` : "Free",
    },
  ];

  const videoColumns: ColumnsType<VideoItem> = [
    {
      title: "Video",
      key: "videoName",
      render: (_, record) => (
        <Text strong>{record.videoName || record.title || "-"}</Text>
      ),
    },
    {
      title: "Topics",
      key: "topics",
      render: (_, record) =>
        (record.topics ?? []).length > 0 ? (
          <Space size={4} wrap>
            {record.topics!.slice(0, 2).map((topic) => (
              <Tag key={topic.id}>{topic.name}</Tag>
            ))}
          </Space>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: "Status",
      key: "isActive",
      align: "right",
      render: (_, record) => {
        const active = (record.isActive ?? record.IsActive) !== false;
        return <Tag color={active ? "green" : "red"}>{active ? "Active" : "Blocked"}</Tag>;
      },
    },
  ];

  const notesColumns: ColumnsType<NotesItem> = [
    {
      title: "Title",
      key: "title",
      render: (_, record) => <Text strong>{record.title}</Text>,
    },
    {
      title: "Topics",
      key: "topics",
      render: (_, record) =>
        (record.topics ?? []).length > 0 ? (
          <Space size={4} wrap>
            {record.topics!.slice(0, 2).map((topic) => (
              <Tag key={topic.id}>{topic.name}</Tag>
            ))}
          </Space>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: "Status",
      key: "isActive",
      align: "right",
      render: (_, record) => (
        <Tag color={record.isActive !== false ? "green" : "red"}>
          {record.isActive !== false ? "Active" : "Blocked"}
        </Tag>
      ),
    },
  ];

  const testColumns: ColumnsType<TestItem> = [
    {
      title: "Test Name",
      key: "testName",
      render: (_, record) => <Text strong>{record.testName || "-"}</Text>,
    },
    {
      title: "Questions",
      key: "questions",
      render: (_, record) => record._count?.questions ?? record.questions?.length ?? 0,
    },
    {
      title: "Attempts",
      key: "attempts",
      align: "right",
      render: (_, record) => <Tag color="blue">{record._count?.attempts ?? 0}</Tag>,
    },
  ];

  const enquiryColumns: ColumnsType<EnquiryItem> = [
    {
      title: "From",
      key: "name",
      render: (_, record) => (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Text strong>{record.name}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.email}
          </Text>
        </div>
      ),
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
      render: (category: string) => <Tag>{category}</Tag>,
    },
    {
      title: "Message",
      dataIndex: "message",
      key: "message",
      render: (msg: string) => (
        <Text style={{ maxWidth: 200 }} ellipsis={{ tooltip: msg }}>
          {msg}
        </Text>
      ),
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      align: "right",
      render: (value: string) => formatDateShort(value),
    },
  ];

  const commentColumns: ColumnsType<VideoCommentGroup> = [
    {
      title: "Video",
      key: "videoName",
      render: (_, group) => {
        const latestComment: CommentItem | undefined =
          group.comments[group.comments.length - 1];
        return (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Text strong>{group.videoName}</Text>
            {latestComment ? (
              <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
                {latestComment.username}: {latestComment.message}
              </Text>
            ) : null}
          </div>
        );
      },
    },
    {
      title: "Comments",
      key: "count",
      align: "right",
      render: (_, group) => (
        <Tag icon={<CommentOutlined />} color="blue">
          {group.comments.length}
        </Tag>
      ),
    },
  ];

  const testimonialColumns: ColumnsType<TestimonialItem> = [
    {
      title: "Student",
      key: "username",
      render: (_, record) => (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Text strong>{record.username}</Text>
          <Text type="secondary" style={{ fontSize: 12 }} ellipsis={{ tooltip: record.review }}>
            {record.review}
          </Text>
        </div>
      ),
    },
    {
      title: "Rating",
      key: "star",
      render: (_, record) => <Rate disabled value={record.star} style={{ fontSize: 12 }} />,
    },
    {
      title: "Status",
      key: "isActive",
      align: "right",
      render: (_, record) => (
        <Tag color={record.isActive !== false ? "green" : "default"}>
          {record.isActive !== false ? "Active" : "Hidden"}
        </Tag>
      ),
    },
  ];

  const watchHistoryColumns: ColumnsType<WatchHistoryItem> = [
    {
      title: "Student",
      key: "user",
      render: (_, record) => (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Text strong>{record.user?.name || "Unknown"}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.user?.email || record.user?.mobile || "-"}
          </Text>
        </div>
      ),
    },
    {
      title: "Video",
      key: "video",
      render: (_, record) => <Text>{record.video?.videoName || "-"}</Text>,
    },
    {
      title: "Watched",
      key: "watchedSeconds",
      render: (_, record) => (
        <Tag color="gold">{formatWatchDuration(record.watchedSeconds)}</Tag>
      ),
    },
    {
      title: "Last Watched",
      key: "lastWatchedAt",
      align: "right",
      render: (_, record) => (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {formatDateTimeShort(record.lastWatchedAt)}
        </Text>
      ),
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Space
        align="center"
        style={{ display: "flex", justifyContent: "space-between", width: "100%" }}
        wrap
      >
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Dashboard Overview
          </Title>
          <Text type="secondary">
            Summary across users, courses, content, engagement, and student video watch history.
          </Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={handleRefreshAll} loading={isRefreshing}>
          Refresh
        </Button>
      </Space>

      <Row gutter={[12, 12]}>
        {kpiCards.map((item) => (
          <Col key={item.key} xs={12} sm={8} md={6} lg={4} xl={4}>
            <Card
              hoverable
              size="small"
              onClick={() => onNavigate(item.key)}
              style={{
                borderRadius: 10,
                borderColor: "#E5E7EB",
              }}
            >
              <Statistic
                title={
                  <Space size={6}>
                    <span style={{ color: "#C88A26" }}>{item.icon}</span>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {item.label}
                    </Text>
                  </Space>
                }
                value={item.total}
                styles={{ content: { fontSize: 22, fontWeight: 700, color: "#06180C" } }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <OverviewSectionCard
            title="Users"
            icon={<UserOutlined />}
            total={usersTotal}
            loading={usersQuery.isFetching}
            dataSource={users}
            columns={userColumns}
            rowKey="id"
            emptyText="No users found."
            onShowMore={() => onNavigate("4")}
          />
        </Col>
        <Col xs={24} xl={12}>
          <OverviewSectionCard
            title="Courses"
            icon={<BookOutlined />}
            total={coursesTotal}
            loading={coursesQuery.isFetching}
            dataSource={courses}
            columns={courseColumns}
            rowKey="id"
            emptyText="No courses found."
            onShowMore={() => onNavigate("9")}
          />
        </Col>
        <Col xs={24} xl={12}>
          <OverviewSectionCard
            title="Videos"
            icon={<VideoCameraOutlined />}
            total={videosTotal}
            loading={videosQuery.isFetching}
            dataSource={videos}
            columns={videoColumns}
            rowKey="id"
            emptyText="No videos found."
            onShowMore={() => onNavigate("2")}
          />
        </Col>
        <Col xs={24} xl={12}>
          <OverviewSectionCard
            title="Notes"
            icon={<FileTextOutlined />}
            total={notesTotal}
            loading={notesQuery.isFetching}
            dataSource={notes}
            columns={notesColumns}
            rowKey="id"
            emptyText="No notes found."
            onShowMore={() => onNavigate("3")}
          />
        </Col>
        <Col xs={24} xl={12}>
          <OverviewSectionCard
            title="MCQ Tests"
            icon={<FormOutlined />}
            total={testsTotal}
            loading={testsQuery.isFetching}
            dataSource={tests}
            columns={testColumns}
            rowKey="id"
            emptyText="No MCQ tests found."
            onShowMore={() => onNavigate("8")}
          />
        </Col>
        <Col xs={24} xl={12}>
          <OverviewSectionCard
            title="Enquiries"
            icon={<MailOutlined />}
            total={enquiriesTotal}
            loading={enquiriesQuery.isFetching}
            dataSource={enquiries}
            columns={enquiryColumns}
            rowKey="id"
            emptyText="No enquiries found."
            onShowMore={() => onNavigate("10")}
          />
        </Col>
        <Col xs={24} xl={12}>
          <OverviewSectionCard
            title="Comments"
            icon={<CommentOutlined />}
            total={commentsTotal}
            loading={commentsQuery.isFetching}
            dataSource={commentGroups}
            columns={commentColumns}
            rowKey="videoId"
            emptyText="No comments found."
            onShowMore={() => onNavigate("6")}
          />
        </Col>
        <Col xs={24} xl={12}>
          <OverviewSectionCard
            title="Testimonials"
            icon={<StarOutlined />}
            total={testimonialsTotal}
            loading={testimonialsQuery.isFetching}
            dataSource={testimonials}
            columns={testimonialColumns}
            rowKey="id"
            emptyText="No testimonials found."
            onShowMore={() => onNavigate("7")}
          />
        </Col>
        <Col xs={24}>
          <OverviewSectionCard
            title="Recent Video Watch History"
            icon={<HistoryOutlined />}
            total={watchHistoryTotal}
            loading={watchHistoryQuery.isFetching}
            dataSource={watchHistories}
            columns={watchHistoryColumns}
            rowKey="id"
            emptyText="No video watch history recorded yet."
            onShowMore={() => onNavigate("11")}
          />
        </Col>
      </Row>
    </div>
  );
}
