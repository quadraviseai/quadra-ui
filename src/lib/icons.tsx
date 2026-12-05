import React, { forwardRef, useId, type ReactNode, type SVGProps } from 'react';

export type QuadraIconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  size?: number | string;
  strokeWidth?: number;
  title?: string;
};

const glyphs = {
  Activity: <><path d="M22 12h-4l-3 8L9 4l-3 8H2" /></>,
  Accessibility: <><circle cx="12" cy="4.5" r="1.5" /><path d="M5 8h14M12 8v5m0 0-4 7m4-7 4 7M7 11l-2 4m12-4 2 4" /></>,
  ArrowDown: <><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></>,
  ArrowLeft: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
  ArrowRight: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
  ArrowUpRight: <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
  Archive: <><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9m-7 3v5m-2-2 2 2 2-2" /></>,
  AtSign: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /><path d="M15 12v1a2 2 0 0 0 4 0v-1" /></>,
  BarChart: <><path d="M3 3v18h18" /><path d="M18 17V9M13 17V5M8 17v-3" /></>,
  Bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  BellOff: <><path d="m3 3 18 18M10.6 5.2A6 6 0 0 1 18 11c0 3 1 4.5 2.2 5.7M6 8v3c0 5-3 5-3 7h12M10 21h4" /></>,
  Bookmark: <><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4Z" /></>,
  Briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" /></>,
  Building: <><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" /></>,
  Calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
  Camera: <><path d="M14 4h-4L8 7H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z" /><circle cx="12" cy="13" r="3" /></>,
  Check: <><path d="m5 12 4 4L19 6" /></>,
  CheckCircle: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
  CheckSquare: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="m8 12 3 3 5-6" /></>,
  ChevronDown: <><path d="m6 9 6 6 6-6" /></>,
  ChevronLeft: <><path d="m15 18-6-6 6-6" /></>,
  ChevronRight: <><path d="m9 18 6-6-6-6" /></>,
  ChevronUp: <><path d="m6 15 6-6 6 6" /></>,
  CircleHelp: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.1-2.4 3.8M12 17h.01" /></>,
  CircleMinus: <><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></>,
  CirclePlus: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8m-4-4h8" /></>,
  Clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  Clipboard: <><rect x="5" y="4" width="14" height="18" rx="2" /><path d="M9 4.5a3 3 0 0 1 6 0V6H9Z" /></>,
  Cloud: <><path d="M20 16.2A4.5 4.5 0 0 0 18.5 8a6.5 6.5 0 0 0-12.6 1.5A4 4 0 0 0 6 17h12" /></>,
  Code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></>,
  Command: <><path d="M9 7V5a2 2 0 1 0-2 2h10a2 2 0 1 0-2-2v14a2 2 0 1 0 2-2H7a2 2 0 1 0 2 2V7" /></>,
  Copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
  CreditCard: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  Database: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3" /></>,
  Download: <><path d="M12 3v12m0 0 5-5m-5 5-5-5" /><path d="M5 17v4h14v-4" /></>,
  Edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
  Eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  EyeOff: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3 3.9M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4-.8" /></>,
  ExternalLink: <><path d="M14 3h7v7m0-7L10 14" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></>,
  File: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" /><path d="M14 3v6h6" /></>,
  FilePlus: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" /><path d="M14 3v6h6m-8 3v6m-3-3h6" /></>,
  FileText: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" /><path d="M14 3v6h6M8 13h8M8 17h8" /></>,
  Flag: <><path d="M4 22V5m0 0c5-4 11 4 16 0v12c-5 4-11-4-16 0" /></>,
  Filter: <><path d="M4 6h16M7 12h10m-7 6h4" /><circle cx="8" cy="6" r="1.5" /><circle cx="14" cy="12" r="1.5" /><circle cx="12" cy="18" r="1.5" /></>,
  Folder: <><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /><path d="M3 9h18" /></>,
  Globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
  Gauge: <><path d="M20.5 15a9 9 0 1 0-17 0" /><path d="m12 13 4-4m-4 4-2 5" /><path d="M5 13h.01M19 13h.01M12 4v1" /></>,
  Grid: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /></>,
  GitBranch: <><circle cx="6" cy="3" r="2" /><circle cx="6" cy="21" r="2" /><circle cx="18" cy="6" r="2" /><path d="M6 5v14m12-11a9 9 0 0 1-9 9" /></>,
  Hash: <><path d="M4 9h16M3 15h16M10 3 8 21m8-18-2 18" /></>,
  Heart: <><path d="M20.8 8.7c0 5.3-8.8 10.3-8.8 10.3S3.2 14 3.2 8.7A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z" /></>,
  Home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></>,
  Info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  Image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
  Layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  LayoutDashboard: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="5" rx="1.5" /><rect x="13" y="10" width="8" height="11" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /></>,
  LifeBuoy: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /><path d="m5.6 5.6 4.3 4.3m4.2 4.2 4.3 4.3m0-12.8-4.3 4.3m-4.2 4.2-4.3 4.3" /></>,
  List: <><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></>,
  Link: <><path d="M10 13a5 5 0 0 0 7.1 0l2-2A5 5 0 0 0 12 3.9l-1.1 1.1" /><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20.1l1.1-1.1" /></>,
  Lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>,
  LogIn: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  LogOut: <><path d="m14 7 5 5-5 5m5-5H7" /><path d="M12 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" /></>,
  Mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  MapPin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  Menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  MessageCircle: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.7 8.7 0 0 1-3.6-.8L4 20l1.3-3.6A7.2 7.2 0 0 1 4 12a7.5 7.5 0 0 1 8-7.5 7.5 7.5 0 0 1 8 7Z" /></>,
  Minus: <><path d="M5 12h14" /></>,
  Moon: <><path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" /></>,
  Package: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8m-9 5v9m-4.5-16.5 9 5" /></>,
  Paperclip: <><path d="m21.4 11.1-8.5 8.5a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" /></>,
  Pause: <><path d="M7 4h3v16H7zM14 4h3v16h-3z" /></>,
  Phone: <><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3.1a2 2 0 0 1-.6 1.7L7.1 10.4a16 16 0 0 0 6 6l1.9-1.9a2 2 0 0 1 1.7-.6l3.1.5a2 2 0 0 1 2.2 2.5Z" /></>,
  Pin: <><path d="M12 17v5" /><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" /></>,
  Play: <><path d="m7 4 13 8-13 8z" /></>,
  MoreHorizontal: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  Plus: <><path d="M12 5v14M5 12h14" /></>,
  Printer: <><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v7H6zM18 12h.01" /></>,
  Receipt: <><path d="M4 2v20l4-2 4 2 4-2 4 2V2l-4 2-4-2-4 2Z" /><path d="M8 9h8m-8 4h8" /></>,
  RefreshCw: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3" /></>,
  Rocket: <><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" /><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09" /><path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05" /></>,
  RotateCcw: <><path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" /><path d="M3 3v5h5m4-1v5l3 2" /></>,
  Save: <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" /><path d="M17 21v-8H7v8M7 3v5h8" /></>,
  Search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
  Send: <><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" /></>,
  Server: <><rect x="3" y="3" width="18" height="8" rx="2" /><rect x="3" y="13" width="18" height="8" rx="2" /><path d="M7 7h.01M7 17h.01M11 7h6m-6 10h6" /></>,
  Share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4" /></>,
  Settings: <><path d="M10 2h4l.7 3a7.5 7.5 0 0 1 1.8 1l2.9-1.2 2 3.5-2.3 2.1a7.5 7.5 0 0 1 0 2.2l2.3 2.1-2 3.5-2.9-1.2a7.5 7.5 0 0 1-1.8 1l-.7 3h-4l-.7-3a7.5 7.5 0 0 1-1.8-1l-2.9 1.2-2-3.5 2.3-2.1a7.5 7.5 0 0 1 0-2.2L2.6 8.3l2-3.5 2.9 1.2a7.5 7.5 0 0 1 1.8-1L10 2Z" /><circle cx="12" cy="12" r="3" /></>,
  ShieldCheck: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  Shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /></>,
  Sliders: <><path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3" /><path d="M2 14h4m4-6h4m4 6h4" /></>,
  Sparkles: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15ZM5 3l.7 1.8L7.5 5.5l-1.8.7L5 8l-.7-1.8-1.8-.7 1.8-.7L5 3Z" /></>,
  Star: <><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" /></>,
  ShoppingBag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
  ShoppingCart: <><path d="M3 3h2l2.5 12h11L21 7H6" /><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></>,
  Sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  Terminal: <><path d="m4 17 6-6-6-6m8 14h8" /></>,
  Trash: <><path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 14h11l1-14M9 7V4h6v3" /></>,
  Upload: <><path d="M12 16V4m0 0L7 9m5-5 5 5" /><path d="M5 14v6h14v-6" /></>,
  User: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  Users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  X: <><path d="m18 6-12 12M6 6l12 12" /></>,
  ThumbsUp: <><path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 0 5-8 1 1a4 4 0 0 1 0 4l-1 3h6a3 3 0 0 1 3 4l-2 6a3 3 0 0 1-3 2H7" /></>,
  Timer: <><circle cx="12" cy="14" r="8" /><path d="M12 10v4l3 2M9 2h6m-3 0v4m5 1 2-2" /></>,
  ToggleLeft: <><rect x="2" y="6" width="20" height="12" rx="6" /><circle cx="8" cy="12" r="4" /></>,
  UserCheck: <><circle cx="10" cy="8" r="4" /><path d="M3 21a7 7 0 0 1 11-5.7m1 2.7 2 2 4-4" /></>,
  UserPlus: <><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0m3-10v6m-3-3h6" /></>,
  Wallet: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18m-5 6h.01M3 5l13-3v3" /></>,
  Wifi: <><path d="M5 12.5a11 11 0 0 1 14 0M8.5 16a5.5 5.5 0 0 1 7 0M12 20h.01" /><path d="M2 9a16 16 0 0 1 20 0" /></>,
  XCircle: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></>,
  ZoomIn: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5m-10-13v6m-3-3h6" /></>,
  ZoomOut: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5M8 11h6" /></>,
  Zap: <><path d="M13 2 3 14h7l-1 8 12-14h-7l-1-6Z" /></>,
} satisfies Record<string, ReactNode>;

export type QuadraIconName = keyof typeof glyphs;
export const quadraIconNames = Object.keys(glyphs) as QuadraIconName[];

export const quadraIconGroups = {
  Navigation: ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUpRight', 'ChevronDown', 'ChevronLeft', 'ChevronRight', 'ChevronUp', 'ExternalLink', 'Home', 'LogIn', 'LogOut', 'Menu', 'MoreHorizontal'] satisfies QuadraIconName[],
  Actions: ['Archive', 'Check', 'CheckSquare', 'Clipboard', 'Copy', 'Download', 'Edit', 'Filter', 'Minus', 'Pause', 'Play', 'Plus', 'Printer', 'RefreshCw', 'RotateCcw', 'Save', 'Search', 'Send', 'Settings', 'Share', 'Sliders', 'Trash', 'Upload', 'X', 'ZoomIn', 'ZoomOut'] satisfies QuadraIconName[],
  Product: ['Activity', 'AtSign', 'BarChart', 'Bell', 'BellOff', 'Bookmark', 'Briefcase', 'Building', 'Calendar', 'Camera', 'Clock', 'Cloud', 'CreditCard', 'Database', 'File', 'FilePlus', 'FileText', 'Flag', 'Folder', 'Gauge', 'GitBranch', 'Grid', 'Hash', 'Image', 'LayoutDashboard', 'LifeBuoy', 'List', 'Mail', 'MapPin', 'MessageCircle', 'Package', 'Paperclip', 'Phone', 'Pin', 'Receipt', 'Rocket', 'Server', 'ShoppingBag', 'ShoppingCart', 'Terminal', 'Timer', 'Wallet', 'Wifi'] satisfies QuadraIconName[],
  Status: ['Accessibility', 'CheckCircle', 'CircleHelp', 'CircleMinus', 'CirclePlus', 'Eye', 'EyeOff', 'Heart', 'Info', 'Lock', 'Shield', 'ShieldCheck', 'Star', 'ThumbsUp', 'ToggleLeft', 'UserCheck', 'UserPlus', 'XCircle', 'Zap'] satisfies QuadraIconName[],
  Essentials: ['Code', 'Command', 'Globe', 'Layers', 'Link', 'Moon', 'Sparkles', 'Sun', 'User', 'Users'] satisfies QuadraIconName[],
} as const;

const IconSvg = forwardRef<SVGSVGElement, QuadraIconProps & { name: QuadraIconName }>(function IconSvg({ name, size = 24, strokeWidth = 1.75, title, children, ...props }, ref) {
  const titleId = useId();
  const labelled = Boolean(title || props['aria-label'] || props['aria-labelledby']);
  return <svg
    ref={ref}
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    focusable="false"
    data-q-icon={name}
    {...props}
    aria-hidden={labelled ? undefined : props['aria-hidden'] ?? true}
    role={labelled ? props.role ?? 'img' : props.role}
    aria-labelledby={props['aria-labelledby'] ?? (title ? titleId : undefined)}
  >
    {title && <title id={titleId}>{title}</title>}
    {glyphs[name]}
    {children}
  </svg>;
});

function createIcon(name: QuadraIconName) {
  const Icon = forwardRef<SVGSVGElement, QuadraIconProps>(function QuadraIcon(props, ref) {
    return <IconSvg ref={ref} name={name} {...props} />;
  });
  Icon.displayName = `${name}Icon`;
  return Icon;
}

export type QuadraIconComponent = React.ForwardRefExoticComponent<QuadraIconProps & React.RefAttributes<SVGSVGElement>>;
export const QuadraIcon = forwardRef<SVGSVGElement, QuadraIconProps & { name: QuadraIconName }>(function QuadraIcon({ name, ...props }, ref) {
  return <IconSvg ref={ref} name={name} {...props} />;
});
QuadraIcon.displayName = 'QuadraIcon';

export const ActivityIcon = createIcon('Activity');
export const AccessibilityIcon = createIcon('Accessibility');
export const ArrowDownIcon = createIcon('ArrowDown');
export const ArrowLeftIcon = createIcon('ArrowLeft');
export const ArrowRightIcon = createIcon('ArrowRight');
export const ArrowUpRightIcon = createIcon('ArrowUpRight');
export const ArchiveIcon = createIcon('Archive');
export const AtSignIcon = createIcon('AtSign');
export const BarChartIcon = createIcon('BarChart');
export const BellIcon = createIcon('Bell');
export const BellOffIcon = createIcon('BellOff');
export const BookmarkIcon = createIcon('Bookmark');
export const BriefcaseIcon = createIcon('Briefcase');
export const BuildingIcon = createIcon('Building');
export const CalendarIcon = createIcon('Calendar');
export const CameraIcon = createIcon('Camera');
export const CheckIcon = createIcon('Check');
export const CheckCircleIcon = createIcon('CheckCircle');
export const CheckSquareIcon = createIcon('CheckSquare');
export const ChevronDownIcon = createIcon('ChevronDown');
export const ChevronLeftIcon = createIcon('ChevronLeft');
export const ChevronRightIcon = createIcon('ChevronRight');
export const ChevronUpIcon = createIcon('ChevronUp');
export const CircleHelpIcon = createIcon('CircleHelp');
export const CircleMinusIcon = createIcon('CircleMinus');
export const CirclePlusIcon = createIcon('CirclePlus');
export const ClockIcon = createIcon('Clock');
export const ClipboardIcon = createIcon('Clipboard');
export const CloudIcon = createIcon('Cloud');
export const CodeIcon = createIcon('Code');
export const CommandIcon = createIcon('Command');
export const CopyIcon = createIcon('Copy');
export const CreditCardIcon = createIcon('CreditCard');
export const DatabaseIcon = createIcon('Database');
export const DownloadIcon = createIcon('Download');
export const EditIcon = createIcon('Edit');
export const EyeIcon = createIcon('Eye');
export const EyeOffIcon = createIcon('EyeOff');
export const ExternalLinkIcon = createIcon('ExternalLink');
export const FileIcon = createIcon('File');
export const FilePlusIcon = createIcon('FilePlus');
export const FileTextIcon = createIcon('FileText');
export const FlagIcon = createIcon('Flag');
export const FilterIcon = createIcon('Filter');
export const FolderIcon = createIcon('Folder');
export const GlobeIcon = createIcon('Globe');
export const GaugeIcon = createIcon('Gauge');
export const GridIcon = createIcon('Grid');
export const GitBranchIcon = createIcon('GitBranch');
export const HashIcon = createIcon('Hash');
export const HeartIcon = createIcon('Heart');
export const HomeIcon = createIcon('Home');
export const InfoIcon = createIcon('Info');
export const ImageIcon = createIcon('Image');
export const LayersIcon = createIcon('Layers');
export const LayoutDashboardIcon = createIcon('LayoutDashboard');
export const LifeBuoyIcon = createIcon('LifeBuoy');
export const ListIcon = createIcon('List');
export const LinkIcon = createIcon('Link');
export const LockIcon = createIcon('Lock');
export const LogInIcon = createIcon('LogIn');
export const LogOutIcon = createIcon('LogOut');
export const MailIcon = createIcon('Mail');
export const MapPinIcon = createIcon('MapPin');
export const MenuIcon = createIcon('Menu');
export const MessageCircleIcon = createIcon('MessageCircle');
export const MinusIcon = createIcon('Minus');
export const MoonIcon = createIcon('Moon');
export const MoreHorizontalIcon = createIcon('MoreHorizontal');
export const PackageIcon = createIcon('Package');
export const PaperclipIcon = createIcon('Paperclip');
export const PauseIcon = createIcon('Pause');
export const PhoneIcon = createIcon('Phone');
export const PinIcon = createIcon('Pin');
export const PlayIcon = createIcon('Play');
export const PlusIcon = createIcon('Plus');
export const PrinterIcon = createIcon('Printer');
export const ReceiptIcon = createIcon('Receipt');
export const RefreshCwIcon = createIcon('RefreshCw');
export const RocketIcon = createIcon('Rocket');
export const RotateCcwIcon = createIcon('RotateCcw');
export const SaveIcon = createIcon('Save');
export const SearchIcon = createIcon('Search');
export const SendIcon = createIcon('Send');
export const ServerIcon = createIcon('Server');
export const ShareIcon = createIcon('Share');
export const SettingsIcon = createIcon('Settings');
export const ShieldIcon = createIcon('Shield');
export const ShieldCheckIcon = createIcon('ShieldCheck');
export const ShoppingBagIcon = createIcon('ShoppingBag');
export const ShoppingCartIcon = createIcon('ShoppingCart');
export const SlidersIcon = createIcon('Sliders');
export const SparklesIcon = createIcon('Sparkles');
export const StarIcon = createIcon('Star');
export const SunIcon = createIcon('Sun');
export const TerminalIcon = createIcon('Terminal');
export const ThumbsUpIcon = createIcon('ThumbsUp');
export const TimerIcon = createIcon('Timer');
export const ToggleLeftIcon = createIcon('ToggleLeft');
export const TrashIcon = createIcon('Trash');
export const UploadIcon = createIcon('Upload');
export const UserIcon = createIcon('User');
export const UserCheckIcon = createIcon('UserCheck');
export const UserPlusIcon = createIcon('UserPlus');
export const UsersIcon = createIcon('Users');
export const WalletIcon = createIcon('Wallet');
export const WifiIcon = createIcon('Wifi');
export const XIcon = createIcon('X');
export const XCircleIcon = createIcon('XCircle');
export const ZoomInIcon = createIcon('ZoomIn');
export const ZoomOutIcon = createIcon('ZoomOut');
export const ZapIcon = createIcon('Zap');
