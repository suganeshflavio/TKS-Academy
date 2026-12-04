"use client";

import React, { useEffect, useState } from "react";
import {
  BookOutlined,
  CommentOutlined,
  DashboardOutlined,
  FileTextOutlined,
  FormOutlined,
  HistoryOutlined,
  MailOutlined,
  ReadOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  StarOutlined,
  UserOutlined,
  // CreditCardOutlined,
  VideoCameraAddOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import DashboardOverview from "@/components/layout/DashboardOverview";
import CoursePage from "@/components/layout/Course";
import Curriculum from "@/components/layout/Curriculum";
import Videos from "@/components/layout/Videos";
import Notes from "@/components/layout/Notes";
import McqTests from "@/components/layout/McqTests";
import Userlist from "@/components/layout/Userlist";
import WatchHistory from "@/components/layout/WatchHistory";
import Comments from "@/components/layout/Comments";
import Enquiries from "@/components/layout/Enquiries";
import Testimonials from "@/components/layout/Testimonials";
// import PaymentList from "@/components/layout/PaymentList";
import {
  Avatar,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Layout,
  Menu,
} from "antd";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/authSlice";
import { getToken } from "@/store/authStorage";
import Image from "next/image";

const { Header, Content, Sider } = Layout;

type MenuItem = Required<MenuProps>["items"][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
  };
}

const items: MenuItem[] = [
  getItem("Overview", "0", <DashboardOutlined />),
  getItem("Content Library", "sub1", <BookOutlined />, [
    getItem("Curriculum", "1", <ReadOutlined />),
    getItem("Videos", "2", <VideoCameraAddOutlined />),
    getItem("Notes", "3", <FileTextOutlined />),
    getItem("MCQ Tests", "8", <FormOutlined />),
  ]),
  getItem("Courses", "9", <ReadOutlined />),
  getItem("User Details", "sub2", <UserOutlined />, [
    getItem("User List", "4", <UserOutlined />),
    getItem("Watch History", "11", <HistoryOutlined />),
    // getItem("Payment List", "5", <CreditCardOutlined />),
  ]),
  getItem("Engagement", "sub3", <CommentOutlined />, [
    getItem("Comments", "6", <CommentOutlined />),
    getItem("Testimonials", "7", <StarOutlined />),
    getItem("Enquiries", "10", <MailOutlined />),
  ]),
];

const PARENT_SUBMENU_BY_KEY: Record<string, string> = {
  "1": "sub1",
  "2": "sub1",
  "3": "sub1",
  "8": "sub1",
  "4": "sub2",
  "11": "sub2",
  "6": "sub3",
  "7": "sub3",
  "10": "sub3",
};

const App: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);
  const [collapsed, setCollapsed] = useState(false);
  const { useBreakpoint } = Grid;
  const screens = useBreakpoint();
  const [selectedMenu, setSelectedMenu] = useState("0");
  const [openKeys, setOpenKeys] = useState<string[]>(["sub1", "sub2", "sub3"]);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigateToSection = (key: string) => {
    setSelectedMenu(key);
    const parentSub = PARENT_SUBMENU_BY_KEY[key];
    if (parentSub) {
      setOpenKeys((prev) => (prev.includes(parentSub) ? prev : [...prev, parentSub]));
    }
  };

  useEffect(() => {
    const activeToken = token ?? getToken();

    if (!activeToken) {
      router.replace("/");
    }
  }, [router, token]);
  const adminName = typeof window !== "undefined" ? sessionStorage.getItem("adminName") : null;

  const isMobile = !screens.lg;
  const renderContent = () => {
    switch (selectedMenu) {
      case "0":
        return <DashboardOverview onNavigate={navigateToSection} />;

      case "1":
        return <Curriculum />;

      case "2":
        return <Videos />;

      case "3":
        return <Notes />;

      case "8":
        return <McqTests />;

      case "9":
        return <CoursePage />;

      case "4":
        return <Userlist />;

      case "11":
        return <WatchHistory />;

      case "6":
        return <Comments />;

      case "7":
        return <Testimonials />;

      case "10":
        return <Enquiries />;

      default:
        return <DashboardOverview onNavigate={navigateToSection} />;
    }
  };
  const userMenu = {
    items: [
      {
        key: "1",
        label: "Profile",
        disabled: true,
      },
      {
        key: "2",
        label: "Logout",
        danger: true,
        disabled: false,
      },
    ],
    onClick: ({ key }: { key: string }) => {
      if (key === "2") {
        dispatch(logout());
        router.replace("/");
      }
    },
  };

  const SidebarContent = (
    <>
      <div
        style={{
          height: 88,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          borderBottom: "1px solid rgba(200, 138, 38, 0.2)",
          background: "linear-gradient(180deg, #092414 0%, #06180C 100%)",
        }}
      >
        <Image
          src="/tks_academy_logo.png"
          alt="TKS Academy logo"
          width={collapsed ? 44 : 64}
          height={collapsed ? 44 : 64}
          preload
          unoptimized
          style={{
            borderRadius: "50%",
            border: "2px solid rgba(200, 138, 38, 0.4)",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
            transition: "all 0.3s ease",
          }}
        />
      </div>

      <Menu
        theme="dark"
        mode="inline"
        items={items}
        selectedKeys={[selectedMenu]}
        openKeys={collapsed ? undefined : openKeys}
        onOpenChange={(keys) => setOpenKeys(keys)}
        style={{
          background: "#06180C",
          border: "none",
          padding: "12px 6px 56px",
        }}
        onClick={({ key }) => navigateToSection(key)}
      />
    </>
  );

  return (
    <Layout hasSider style={{ minHeight: "100vh" }}>
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={200}
          collapsedWidth={80}
          style={{
            background: "#06180C",
            borderRight: "1px solid rgba(200, 138, 38, 0.15)",
            position: "fixed",
            left: 0,
            top: 0,
            bottom: 0,
            height: "100vh",
            overflowY: "auto",
            overflowX: "hidden",
            zIndex: 100,
          }}
        >
          {SidebarContent}
        </Sider>
      )}

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          placement="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          styles={{
            body: { background: "#06180C", padding: 0 },
            header: {
              background: "#06180C",
              borderBottom: "1px solid rgba(200, 138, 38, 0.2)",
            },
          }}
        >
          <div
            style={{
              height: 80,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
              borderBottom: "1px solid rgba(200, 138, 38, 0.2)",
            }}
          >
            <Image
              src="/tks_academy_logo.png"
              alt="TKS Academy logo"
              width={56}
              height={56}
              unoptimized
              style={{
                borderRadius: "50%",
                border: "2px solid rgba(200, 138, 38, 0.4)",
              }}
            />
          </div>
          <Menu
            theme="dark"
            mode="inline"
            items={items}
            selectedKeys={[selectedMenu]}
            openKeys={openKeys}
            onOpenChange={(keys) => setOpenKeys(keys)}
            style={{ background: "#06180C", border: "none", padding: "12px 6px" }}
            onClick={({ key }) => {
              navigateToSection(key);
              setMobileOpen(false);
            }}
          />
        </Drawer>
      )}

      <Layout
        style={{
          marginLeft: isMobile ? 0 : collapsed ? 80 : 200,
          minHeight: "100vh",
          minWidth: 0,
          transition: "margin-left 0.2s ease",
        }}
      >
        {/* Header */}
        <Header
          style={{
            background: "#fff",
            padding: "0 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #E5E7EB",
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04)",
            position: "sticky",
            top: 0,
            zIndex: 99,
          }}
        >
          {/* Left Side */}
          <div>
            {isMobile && (
              <Button
                type="text"
                icon={
                  mobileOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />
                }
                onClick={() => setMobileOpen(!mobileOpen)}
              />
            )}
          </div>

          {/* Right Side */}
          <Dropdown menu={userMenu} trigger={["click"]}>
            <div
              style={{
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Avatar
                icon={<UserOutlined />}
                style={{
                  backgroundColor: "#06180C",
                  color: "#DDA035",
                  border: "1px solid rgba(200, 138, 38, 0.4)",
                }}
              />

              {!isMobile && (
                <span style={{ fontWeight: 500, color: "#1F2937" }}>
                  {adminName ?? "Admin"}
                </span>
              )}
            </div>
          </Dropdown>
        </Header>

        {/* Content */}
        <Content
          style={{
            margin: 16,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 24,
              minHeight: 630,
              border: "1px solid #E5E7EB",
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02)",
            }}
          >
            {/* Content Here */}
            {renderContent()}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default App;
