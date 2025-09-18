import React from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Home, 
  Users, 
  Book, 
  BarChart, 
  Calendar, 
  User, 
  Settings, 
  Shield, 
  Building,
  FileText,
  ChartLine
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  active?: boolean;
  badge?: number;
}

interface SidebarNavProps {
  items: NavItem[];
}

const iconMap = {
  home: Home,
  users: Users,
  book: Book,
  'chart-bar': BarChart,
  'chart-line': ChartLine,
  calendar: Calendar,
  user: User,
  cogs: Settings,
  shield: Shield,
  building: Building,
  tasks: FileText
};

export default function SidebarNav({ items }: SidebarNavProps) {
  return (
    <nav className="w-64 bg-card border-r border-border min-h-screen" data-testid="sidebar-nav">
      <div className="p-4">
        <ul className="space-y-2">
          {items.map((item, index) => {
            const Icon = iconMap[item.icon as keyof typeof iconMap] || Home;
            return (
              <li key={index}>
                <Button
                  variant={item.active ? "default" : "ghost"}
                  className={`w-full justify-start space-x-3 ${
                    item.active 
                      ? 'bg-primary text-primary-foreground' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  } transition-colors`}
                  data-testid={`nav-item-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <Icon size={16} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && item.badge > 0 && (
                    <Badge 
                      variant={item.active ? "secondary" : "default"}
                      className={`ml-auto text-xs px-2 py-1 ${
                        item.active 
                          ? 'bg-primary-foreground text-primary' 
                          : 'bg-destructive text-destructive-foreground'
                      }`}
                      data-testid={`badge-${item.label.toLowerCase().replace(' ', '-')}`}
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
