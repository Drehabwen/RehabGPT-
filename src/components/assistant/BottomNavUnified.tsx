/**
 * BottomNavUnified — 家长端底部 3 栏导航（固定悬浮胶囊）
 *
 * 首页 | 训练打卡 | 报告处方
 *
 * 自驱动路由：使用 useNavigate + useLocation，无需外部回调
 * 固定悬浮于视口底部，不占内容流高度
 */

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, ClipboardCheck, FileText } from 'lucide-react';
import { useScaleStore } from '../../chatbot/store/useScaleStore';

const TABS = [
  {
    id: 'chat',
    label: '首页',
    icon: LayoutDashboard,
    path: '/chat',
  },
  {
    id: 'tracking',
    label: '训练打卡',
    icon: ClipboardCheck,
    path: '/tracking',
  },
  {
    id: 'result',
    label: '报告处方',
    icon: FileText,
    path: '/result',
  },
] as const;

export const BottomNavUnified: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // P1-5: 检查是否有待填量表，在"报告处方"tab 上显示红点角标
  const pendingCount = useScaleStore((s) => s.pendingScales.length);

  const activeTab = (() => {
    const p = location.pathname;
    if (p.startsWith('/chat')) return 'chat';
    if (p.startsWith('/tracking')) return 'tracking';
    if (p.startsWith('/result')) return 'result';
    return 'chat';
  })();

  return (
    <nav className="fixed left-1/2 bottom-3.5 -translate-x-1/2 w-[min(560px,calc(100vw-24px))] h-[68px] grid grid-cols-3 items-center rounded-[28px] border border-[var(--border-light)] bg-[var(--surface)]/95 shadow-[0_16px_42px_rgba(27,74,63,0.13)] backdrop-blur-[18px] z-50 select-none">
      {TABS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        const showBadge = item.id === 'result' && pendingCount > 0;
        return (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors duration-200 cursor-pointer ${
              isActive
                ? 'text-[var(--text-brand)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <div className="relative">
              <Icon
                size={20}
                className={`transition-transform duration-200 ${isActive ? 'stroke-[2.5]' : ''}`}
              />
              {/* P1-5: 新报告/待填量表角标 */}
              {showBadge && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </div>
            <span className="text-[11px] font-extrabold tracking-wide">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNavUnified;
