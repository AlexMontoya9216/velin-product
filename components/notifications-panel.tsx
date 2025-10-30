"use client"

import { Bell, X, AlertTriangle, CheckCircle2, TrendingDown } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

interface Notification {
  id: string
  type: "milestone_met" | "milestone_missed" | "at_risk"
  title: string
  message: string
  timestamp: string
  initiative?: string
  project?: string
}

export function NotificationsPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: "milestone_missed",
      title: "Milestone Missed",
      message: "Enterprise Outreach: Only 50/100 deals closed with 75% budget spent",
      timestamp: "2 hours ago",
      initiative: "Sales Initiatives",
      project: "Enterprise Outreach",
    },
    {
      id: "2",
      type: "milestone_met",
      title: "Milestone Achieved",
      message: "LinkedIn Ads: Exceeded lead generation target (620/500)",
      timestamp: "5 hours ago",
      initiative: "Marketing Initiatives",
      project: "LinkedIn Ads",
    },
    {
      id: "3",
      type: "at_risk",
      title: "Project At Risk",
      message: "Reduce Discounts: ROI per unit unhealthy at $0.08",
      timestamp: "1 day ago",
      initiative: "Health Initiatives",
      project: "Reduce Discounts",
    },
    {
      id: "4",
      type: "milestone_met",
      title: "Initiative Exceeding Target",
      message: "Take Rate Initiatives: +3.4% avg deal size (target: +2%)",
      timestamp: "2 days ago",
      initiative: "Take Rate Initiatives",
    },
  ])

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "milestone_met":
        return <CheckCircle2 className="w-5 h-5 text-emerald-400" />
      case "milestone_missed":
        return <AlertTriangle className="w-5 h-5 text-red-400" />
      case "at_risk":
        return <TrendingDown className="w-5 h-5 text-amber-400" />
      default:
        return <Bell className="w-5 h-5 text-[#D4AF37]" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "milestone_met":
        return "border-l-emerald-400 bg-emerald-400/5"
      case "milestone_missed":
        return "border-l-red-400 bg-red-400/5"
      case "at_risk":
        return "border-l-amber-400 bg-amber-400/5"
      default:
        return "border-l-[#D4AF37] bg-[#D4AF37]/5"
    }
  }

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const unreadCount = notifications.length

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg bg-[#1A1A1A] border border-[#2A2A2A] hover:bg-[#222222] transition-colors"
      >
        <Bell className="w-5 h-5 text-[#D4AF37]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-12 w-96 max-h-[600px] bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg shadow-2xl z-50 overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-[#2A2A2A] flex items-center justify-between bg-[#0D0D0D]">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="font-semibold text-[#F5F5F5]">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 bg-[#D4AF37]/20 text-[#D4AF37] text-xs font-medium rounded">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-[#2A2A2A] rounded transition-colors">
                <X className="w-4 h-4 text-[#808080]" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              {notifications.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-12 h-12 text-[#808080] mx-auto mb-3 opacity-50" />
                  <p className="text-[#808080] text-sm">No new notifications</p>
                  <p className="text-[#606060] text-xs mt-1">Subscribe to initiatives and projects to receive alerts</p>
                </div>
              ) : (
                <div className="divide-y divide-[#2A2A2A]">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 border-l-4 ${getNotificationColor(notification.type)} hover:bg-[#222222]/50 transition-colors`}
                    >
                      <div className="flex gap-3">
                        <div className="flex-shrink-0 mt-0.5">{getNotificationIcon(notification.type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h4 className="text-sm font-semibold text-[#F5F5F5]">{notification.title}</h4>
                            <button
                              onClick={() => dismissNotification(notification.id)}
                              className="flex-shrink-0 p-1 hover:bg-[#2A2A2A] rounded transition-colors"
                            >
                              <X className="w-3 h-3 text-[#808080]" />
                            </button>
                          </div>
                          <p className="text-sm text-[#C0C0C0] leading-relaxed mb-2">{notification.message}</p>
                          <div className="flex items-center gap-2 text-xs text-[#808080]">
                            {notification.initiative && (
                              <span className="px-2 py-0.5 bg-[#2A2A2A] rounded">{notification.initiative}</span>
                            )}
                            {notification.project && (
                              <span className="px-2 py-0.5 bg-[#2A2A2A] rounded">{notification.project}</span>
                            )}
                            <span className="ml-auto">{notification.timestamp}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {notifications.length > 0 && (
              <div className="px-4 py-3 border-t border-[#2A2A2A] bg-[#0D0D0D]">
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full border-[#2A2A2A] text-[#C0C0C0] hover:bg-[#2A2A2A] bg-transparent"
                  onClick={() => setNotifications([])}
                >
                  Clear All
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
