import {
  ArrowLeft,
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  CircleAlert,
  CircleCheck,
  CircleX,
  Code,
  Copy,
  Eye,
  EyeOff,
  Info,
  Link,
  LoaderCircle,
  Mail,
  Minus,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";

export const iconRegistry = {
  /* =========================
     Navigation
  ========================= */

  expand: ChevronDown,
  collapse: ChevronUp,
  back: ArrowLeft,

  /* =========================
     Actions & Presets
  ========================= */

  add: Plus,
  remove: Minus,
  clear: X,
  close: X,
  cancel: Ban,
  check: Check,
  save: Save,
  send: Send,
  reset: RotateCcw,
  delete: Trash2,
  edit: Pencil,
  copy: Copy,
  code: Code,

  /* =========================
     Input Types
  ========================= */

  email: Mail,
  url: Link,
  phone: Phone,
  search: Search,

  /* =========================
     Password
  ========================= */

  showPassword: Eye,
  hidePassword: EyeOff,

  /* =========================
     Feedback
  ========================= */

  success: CircleCheck,
  error: CircleX,
  warning: CircleAlert,
  info: Info,

  /* =========================
     Status
  ========================= */

  loading: LoaderCircle,
} as const;

export type IconName = keyof typeof iconRegistry;