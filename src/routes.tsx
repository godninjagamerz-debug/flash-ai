import { lazy, type ReactNode } from 'react';

const Chat = lazy(() => import('./pages/Chat'));
const WebBuilder = lazy(() => import('./pages/WebBuilder'));
const Plans = lazy(() => import('./pages/Plans'));
const Login = lazy(() => import('./pages/Login'));
const Admin = lazy(() => import('./pages/Admin'));
const Settings = lazy(() => import('./pages/Settings'));
const ApiKeys = lazy(() => import('./pages/ApiKeys'));
const ImageGen = lazy(() => import('./pages/ImageGen'));
const MediaHub = lazy(() => import('./pages/MediaHub'));
const Beta = lazy(() => import('./pages/Beta'));
const CustomAppPreview = lazy(() => import('./pages/CustomAppPreview'));
const Terms = lazy(() => import('./pages/Terms'));

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  { name: 'Chat',           path: '/',               element: <Chat /> },
  { name: 'Web Builder',    path: '/builder',        element: <WebBuilder /> },
  { name: 'Plans',          path: '/plans',           element: <Plans /> },
  { name: 'Settings',       path: '/settings',        element: <Settings /> },
  { name: 'Media Hub',      path: '/media-hub',       element: <MediaHub /> },
  { name: 'App Preview',    path: '/app/:slug',       element: <CustomAppPreview />, visible: false },
  { name: 'Image Gen',      path: '/image-gen',       element: <ImageGen />,      visible: false },
  { name: 'Beta',           path: '/beta',            element: <Beta />,          visible: false },
  { name: 'API Keys',       path: '/api-keys',        element: <ApiKeys />,       visible: false },
  { name: 'Terms',          path: '/terms',           element: <Terms />,         visible: false },
  { name: 'Login',          path: '/login',           element: <Login />,         visible: false },
  { name: 'Admin',          path: '/admin',           element: <Admin />,         visible: false },
];

export default routes;