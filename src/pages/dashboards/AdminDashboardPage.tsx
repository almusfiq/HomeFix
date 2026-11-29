import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  Home,
  MapPin,
  Radio,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sliders,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { DashboardShell, type DashboardNavItem } from '../../components/dashboard/DashboardShell';
import {
  BookingStatusBadge,
  SectionTabs,
  StatCard,
} from '../../components/dashboard/StatusBadge';
import { DhakaGoogleMap, type DhakaMapMarker } from '../../components/maps/DhakaGoogleMap';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useDirectory } from '../../context/DirectoryContext';
import { directoryService } from '../../services/directoryService';
import type { BookingStatus } from '../../types/dashboard';
import { formatBdt } from '../../utils/directoryFilters';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const {
    bookings,
    addresses,
    appliances,
    payouts,
    coupons,
    warrantyClaims,
    tickets,
    pendingVerifications,
    auditLogs,
    platformSettings,
    hiddenReviewIds,
    servicePriceLimits,
    users,
    isTechnicianOnline,
    manualAssignBooking,
    cancelBooking,
    resolveVerification,
    updatePlatformSettings,
    updateServicePriceLimit,
    updatePayoutStatus,
    updateWarrantyClaimStatus,
    resolveSupportTicket,
    toggleCoupon,
    createCoupon,
    toggleReviewHidden,
    toggleTechnicianVerified,
    resetDemoData,
  } = useAppData();
  const { pushToast, directoryVersion } = useDirectory();

  const SERVICES = useMemo(() => directoryService.getServices(), [directoryVersion]);
  const AREAS = useMemo(() => directoryService.getAreas(), [directoryVersion]);
  const SHOPS = useMemo(() => directoryService.getShops(), [directoryVersion]);
  const TECHNICIANS = useMemo(() => directoryService.getTechnicians(), [directoryVersion]);
  const REVIEWS = useMemo(() => directoryService.getReviews(), [directoryVersion]);
  const servicesById = useMemo(() => Object.fromEntries(SERVICES.map((s) => [s.id, s])), [SERVICES]);
  const areasById = useMemo(() => Object.fromEntries(AREAS.map((a) => [a.id, a])), [AREAS]);
  const techsById = useMemo(() => Object.fromEntries(TECHNICIANS.map((t) => [t.id, t])), [TECHNICIANS]);

  const adminName = user?.name ?? 'Nusrat Jahan';

  const [activeTab, setActiveTab] = useState('overview');
  const [directorySubTab, setDirectorySubTab] = useState<'customers' | 'technicians' | 'shops'>('customers');
  const [customerSearch, setCustomerSearch] = useState('');
  const [techSearch, setTechSearch] = useState('');
  const [techFilter, setTechFilter] = useState<'all' | 'online' | 'verified' | 'unverified'>('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedTechId, setSelectedTechId] = useState<string | null>(null);
  const [bookingsSubTab, setBookingsSubTab] = useState<'all' | 'warranty' | 'tickets'>('all');
  const [approvalsSubTab, setApprovalsSubTab] = useState<'verifications' | 'payouts' | 'moderation'>('verifications');
  const [settingsSubTab, setSettingsSubTab] = useState<'rules' | 'rates' | 'coupons'>('rules');

  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | BookingStatus>('all');
  const [assignTechByBooking, setAssignTechByBooking] = useState<Record<string, string>>({});

  // New Coupon form
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'fixed' | 'percent'>('fixed');
  const [newCouponVal, setNewCouponVal] = useState('150');
  const [newCouponMin] = useState('700');

  const escalatedBookings = bookings.filter(
    (b) => b.status === 'NO_TECH_FOUND' || (b.status === 'SEARCHING' && !b.technicianId),
  );
  const activeBookings = bookings.filter(
    (b) => !['COMPLETED', 'PAID', 'REVIEWED', 'CANCELLED'].includes(b.status),
  );
  const pendingVerCount = pendingVerifications.filter((v) => v.status === 'pending').length;
  const pendingPayoutCount = payouts.filter((p) => p.status === 'pending').length;
  const openClaimsCount = warrantyClaims.filter((w) => w.status !== 'resolved').length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'resolved').length;

  const totalGmv =
    bookings
      .filter((b) => b.status !== 'CANCELLED')
      .reduce((sum, b) => sum + b.pricing.total, 0) + 284500;
  const commissionEarned = Math.round((totalGmv * platformSettings.commissionRate) / 100);

  const customerUsers = useMemo(
    () => users.filter((u) => u.role === 'customer'),
    [users],
  );
  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customerUsers;
    return customerUsers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (areasById[c.areaId]?.name ?? '').toLowerCase().includes(q),
    );
  }, [customerUsers, customerSearch, areasById]);

  const filteredTechnicians = useMemo(() => {
    const q = techSearch.trim().toLowerCase();
    return TECHNICIANS.filter((t) => {
      const online = isTechnicianOnline(t.id, t.isOnline);
      if (techFilter === 'online' && !online) return false;
      if (techFilter === 'verified' && !t.isVerified) return false;
      if (techFilter === 'unverified' && t.isVerified) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.specialty.toLowerCase().includes(q) ||
        (areasById[t.primaryAreaId]?.name ?? '').toLowerCase().includes(q)
      );
    });
  }, [TECHNICIANS, techSearch, techFilter, isTechnicianOnline, areasById]);

  const selectedCustomer = useMemo(
    () => customerUsers.find((c) => c.uid === selectedCustomerId) ?? null,
    [customerUsers, selectedCustomerId],
  );
  const selectedTech = useMemo(
    () => TECHNICIANS.find((t) => t.id === selectedTechId) ?? null,
    [TECHNICIANS, selectedTechId],
  );

  const navItems: DashboardNavItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      subtitle: 'Platform KPIs, area demand, and urgent alerts',
      icon: <Home className="w-4 h-4" />,
    },
    {
      id: 'dispatch',
      label: 'Live Dispatch',
      subtitle: 'Monitor active pros and manually assign waiting bookings',
      icon: <Radio className="w-4 h-4" />,
      badge: escalatedBookings.length,
    },
    {
      id: 'bookings',
      label: 'Bookings & Support',
      subtitle: 'Search orders, handle warranty revisits, and close tickets',
      icon: <ClipboardList className="w-4 h-4" />,
      badge: openClaimsCount + openTicketsCount,
    },
    {
      id: 'directory',
      label: 'Customers & Techs',
      subtitle: 'View every registered customer, technician, and repair shop',
      icon: <Users className="w-4 h-4" />,
      badge: customerUsers.length + TECHNICIANS.length,
    },
    {
      id: 'approvals',
      label: 'Approvals & Trust',
      subtitle: 'Verify new partners, approve payouts, and moderate reviews',
      icon: <ShieldCheck className="w-4 h-4" />,
      badge: pendingVerCount + pendingPayoutCount,
    },
    {
      id: 'settings',
      label: 'Rates & Promos',
      subtitle: 'Commission rules, BDT service limits, and discount coupons',
      icon: <Sliders className="w-4 h-4" />,
    },
  ];

  const dispatchMapMarkers: DhakaMapMarker[] = useMemo(() => {
    const markers: DhakaMapMarker[] = [];

    TECHNICIANS.slice(0, 12).forEach((tech, idx) => {
      const online = isTechnicianOnline(tech.id, tech.isOnline);
      if (!online) return;
      const area = areasById[tech.primaryAreaId];
      if (!area) return;
      const jitterLat = ((idx % 3) - 1) * 0.004;
      const jitterLng = ((idx % 2) * 2 - 1) * 0.004;
      markers.push({
        id: `t-${tech.id}`,
        lat: area.lat + jitterLat,
        lng: area.lng + jitterLng,
        title: `${tech.name} (${tech.tier})`,
        subtitle: `${tech.specialty} · ${area.name}`,
        meta: `Online · ★ ${tech.rating.toFixed(1)} · ${tech.acceptanceRate}% accept`,
        tone: 'technician',
      });
    });

    SHOPS.forEach((shop) => {
      const area = areasById[shop.primaryAreaId];
      if (!area) return;
      markers.push({
        id: `s-${shop.id}`,
        lat: area.lat + 0.002,
        lng: area.lng + 0.002,
        title: shop.name,
        subtitle: `${shop.staffIds.length} staff · ${area.name}`,
        meta: `★ ${shop.rating.toFixed(1)} · Verified Shop`,
        tone: 'shop',
      });
    });

    activeBookings.forEach((b) => {
      const isAlert = b.status === 'NO_TECH_FOUND' || b.status === 'SEARCHING';
      markers.push({
        id: `b-${b.id}`,
        lat: b.address.lat,
        lng: b.address.lng,
        title: `${b.id} · ${servicesById[b.serviceId]?.name ?? b.serviceId}`,
        subtitle: `${b.customerName} · ${areasById[b.address.areaId]?.name}`,
        meta: `${b.status.replace(/_/g, ' ')} · ${formatBdt(b.pricing.total)}`,
        tone: isAlert ? 'alert' : 'booking',
      });
    });

    return markers;
  }, [activeBookings, isTechnicianOnline]);

  const areaDemand = useMemo(() => {
    const counts: Record<string, number> = {};
    bookings.forEach((b) => {
      counts[b.address.areaId] = (counts[b.address.areaId] ?? 0) + 1;
    });
    return Object.entries(counts)
      .map(([areaId, count]) => ({ areaId, name: areasById[areaId]?.name ?? areaId, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        (servicesById[b.serviceId]?.name ?? '').toLowerCase().includes(q) ||
        (areasById[b.address.areaId]?.name ?? '').toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingSearch, bookingStatusFilter]);

  const handleManualAssign = (bookingId: string) => {
    const techId = assignTechByBooking[bookingId] || TECHNICIANS[0].id;
    manualAssignBooking(bookingId, techId, adminName);
    pushToast(`Assigned ${bookingId} to ${techsById[techId]?.name ?? techId}`, 'success');
  };

  return (
    <DashboardShell
      role="admin"
      roleTitle="Admin Ops"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      navItems={navItems}
      headerAction={
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            pushToast('Demo data reset');
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-[#E8E2DA] bg-white text-[#14110F] hover:border-[#14110F]/40 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Demo
        </button>
      }
    >
      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {escalatedBookings.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#D92D20] font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {escalatedBookings.length} booking(s) are waiting for a technician assignment.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('dispatch')}
                className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#D92D20] text-white"
              >
                Assign Now →
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Monthly GMV"
              value={formatBdt(totalGmv)}
              hint={`${bookings.length} orders`}
            />
            <StatCard
              label="Platform Commission"
              value={formatBdt(commissionEarned)}
              hint={`Rate: ${platformSettings.commissionRate}%`}
              accentClass="text-[#0F5132]"
            />
            <StatCard
              label="Active Bookings"
              value={activeBookings.length}
              hint={`${escalatedBookings.length} unassigned`}
              accentClass={escalatedBookings.length > 0 ? 'text-[#F2542D]' : 'text-[#14110F]'}
              actionLabel="Live map →"
              onAction={() => setActiveTab('dispatch')}
            />
            <StatCard
              label="Pending Approvals"
              value={pendingVerCount + pendingPayoutCount}
              hint={`${pendingVerCount} docs · ${pendingPayoutCount} payouts`}
              actionLabel="Review →"
              onAction={() => setActiveTab('approvals')}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8E2DA] p-6">
              <h2 className="text-sm font-bold text-[#14110F] mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#F2542D]" aria-hidden="true" />
                Top Dhaka Areas by Bookings
              </h2>
              <div className="space-y-3">
                {areaDemand.map((row) => {
                  const maxVal = areaDemand[0]?.count || 1;
                  const pct = Math.round((row.count / maxVal) * 100);
                  return (
                    <div key={row.areaId} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-[#14110F]">{row.name}</span>
                        <span className="text-[#6B645E] tabular-nums">{row.count} bookings</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#FAF8F5] border border-[#E8E2DA] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#F2542D]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E2DA] p-6">
              <h2 className="text-sm font-bold text-[#14110F] mb-3">Recent Operations Activity</h2>
              <div className="space-y-3">
                {auditLogs.slice(0, 5).map((log) => (
                  <div
                    key={log.id}
                    className="pb-2.5 border-b border-[#E8E2DA] last:border-0 last:pb-0 text-xs"
                  >
                    <p className="font-bold text-[#14110F]">{log.target}</p>
                    <p className="text-[#6B645E] mt-0.5">{log.detail}</p>
                    <p className="text-[11px] text-[#6B645E] mt-0.5 tabular-nums">
                      {log.actorName} ·{' '}
                      {new Date(log.at).toLocaleTimeString('en-GB', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. LIVE DISPATCH */}
      {activeTab === 'dispatch' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E8E2DA] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#14110F] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#F2542D]" aria-hidden="true" />
                  Dhaka Dispatch Map
                </h2>
                <p className="text-xs text-[#6B645E]">
                  Green = Online Techs · Slate = Shops · Orange = Active Jobs · Red = Needs Assign
                </p>
              </div>
              <span className="text-xs font-semibold text-[#14110F] tabular-nums">
                Radius: {platformSettings.searchRadiusKm} km · Timeout: {platformSettings.offerTimeoutSec}s
              </span>
            </div>

            <DhakaGoogleMap
              markers={dispatchMapMarkers}
              center={{ lat: 23.7808, lng: 90.4006 }}
              zoom={12}
              heightClassName="h-[360px]"
              ariaLabel="Admin Dhaka live dispatch Google Map"
            />
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-4">
            <h3 className="text-base font-bold text-[#14110F]">
              Waiting for Manual Assignment ({escalatedBookings.length})
            </h3>
            {escalatedBookings.length === 0 ? (
              <p className="text-xs text-[#0F5132] font-semibold">
                Every active booking currently has an assigned technician.
              </p>
            ) : (
              <div className="space-y-3">
                {escalatedBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold tabular-nums">{b.id}</span>
                        <BookingStatusBadge status={b.status} />
                      </div>
                      <p className="text-sm font-bold text-[#14110F] mt-1">
                        {servicesById[b.serviceId]?.name} · {areasById[b.address.areaId]?.name}
                      </p>
                      <p className="text-xs text-[#6B645E]">
                        {b.customerName} ({b.customerPhone}) — {b.problem}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        aria-label={`Assign technician to ${b.id}`}
                        value={assignTechByBooking[b.id] ?? TECHNICIANS[0].id}
                        onChange={(e) =>
                          setAssignTechByBooking((prev) => ({ ...prev, [b.id]: e.target.value }))
                        }
                        className="px-3 py-2 rounded-full border border-[#E8E2DA] bg-white text-xs font-semibold"
                      >
                        {TECHNICIANS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} — {areasById[t.primaryAreaId]?.name} ({t.rating}★)
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleManualAssign(b.id)}
                        className="px-4 py-2 rounded-full text-xs font-semibold bg-[#F2542D] text-white hover:bg-[#D94323]"
                      >
                        Assign Tech
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. BOOKINGS & SUPPORT */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <SectionTabs
            value={bookingsSubTab}
            onChange={setBookingsSubTab}
            tabs={[
              { id: 'all', label: 'All Bookings', badge: bookings.length },
              { id: 'warranty', label: 'Warranty Claims', badge: openClaimsCount },
              { id: 'tickets', label: 'Support Tickets', badge: openTicketsCount },
            ]}
          />

          {bookingsSubTab === 'all' && (
            <div className="bg-white rounded-2xl border border-[#E8E2DA] overflow-hidden">
              <div className="p-4 border-b border-[#E8E2DA] flex flex-wrap items-center justify-between gap-3">
                <input
                  type="search"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search ID, customer, service, or area..."
                  aria-label="Search bookings"
                  className="w-full sm:w-80 px-3.5 py-2 rounded-full border border-[#E8E2DA] bg-[#FAF8F5] text-xs"
                />
                <select
                  value={bookingStatusFilter}
                  aria-label="Filter bookings by status"
                  onChange={(e) => setBookingStatusFilter(e.target.value as 'all' | BookingStatus)}
                  className="px-3.5 py-2 rounded-full border border-[#E8E2DA] bg-[#FAF8F5] text-xs font-semibold"
                >
                  <option value="all">All Statuses ({bookings.length})</option>
                  <option value="SEARCHING">Searching</option>
                  <option value="NO_TECH_FOUND">No Tech Found</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="EN_ROUTE">En Route</option>
                  <option value="QUOTE_SENT">Quote Sent</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="PAID">Paid</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-[#6B645E] border-b border-[#E8E2DA]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">ID</th>
                      <th className="py-3 px-4 font-semibold">Customer & Area</th>
                      <th className="py-3 px-4 font-semibold">Service</th>
                      <th className="py-3 px-4 font-semibold">Technician</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Total</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E2DA]">
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#FAF8F5]/60">
                        <td className="py-3 px-4 font-bold tabular-nums">{b.id}</td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#14110F]">{b.customerName}</p>
                          <p className="text-[#6B645E]">{areasById[b.address.areaId]?.name}</p>
                        </td>
                        <td className="py-3 px-4">{servicesById[b.serviceId]?.name}</td>
                        <td className="py-3 px-4">
                          {b.technicianId ? techsById[b.technicianId]?.name : 'Unassigned'}
                        </td>
                        <td className="py-3 px-4">
                          <BookingStatusBadge status={b.status} />
                        </td>
                        <td className="py-3 px-4 text-right font-bold tabular-nums">
                          {formatBdt(b.pricing.total)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {!['COMPLETED', 'PAID', 'REVIEWED', 'CANCELLED'].includes(b.status) && (
                            <button
                              type="button"
                              onClick={() => {
                                cancelBooking(b.id, adminName, 'Cancelled by Admin Ops');
                                pushToast(`Cancelled ${b.id}`);
                              }}
                              className="text-[#D92D20] font-semibold hover:underline"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {bookingsSubTab === 'warranty' && (
            <div className="bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-3">
              <h2 className="text-base font-bold text-[#14110F]">Warranty Revisit Claims</h2>
              {warrantyClaims.map((w) => (
                <div
                  key={w.id}
                  className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#14110F]">
                      {w.id} ({w.bookingId}) · {w.customerName}
                    </p>
                    <p className="text-[#6B645E] mt-0.5">{w.reason}</p>
                  </div>
                  {w.status !== 'resolved' ? (
                    <button
                      type="button"
                      onClick={() => updateWarrantyClaimStatus(w.id, 'resolved', adminName)}
                      className="px-4 py-1.5 rounded-full bg-[#0F5132] text-white font-semibold shrink-0"
                    >
                      Mark Resolved
                    </button>
                  ) : (
                    <span className="text-[#0F5132] font-semibold">Resolved</span>
                  )}
                </div>
              ))}
            </div>
          )}

          {bookingsSubTab === 'tickets' && (
            <div className="bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-3">
              <h2 className="text-base font-bold text-[#14110F]">Support & Dispute Tickets</h2>
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#14110F]">
                      {t.id} · {t.subject}
                    </p>
                    <p className="text-[#6B645E] mt-0.5">
                      {t.userName} ({t.category}) — {t.message}
                    </p>
                  </div>
                  {t.status !== 'resolved' ? (
                    <button
                      type="button"
                      onClick={() => resolveSupportTicket(t.id, adminName)}
                      className="px-4 py-1.5 rounded-full bg-[#14110F] text-white font-semibold shrink-0"
                    >
                      Mark Resolved
                    </button>
                  ) : (
                    <span className="text-[#0F5132] font-semibold">Resolved</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. CUSTOMERS, TECHNICIANS & SHOPS */}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          <SectionTabs
            value={directorySubTab}
            onChange={(tab) => {
              setDirectorySubTab(tab);
              setSelectedCustomerId(null);
              setSelectedTechId(null);
            }}
            tabs={[
              { id: 'customers', label: 'All Customers', badge: customerUsers.length },
              { id: 'technicians', label: 'All Technicians', badge: TECHNICIANS.length },
              { id: 'shops', label: 'Repair Shops', badge: SHOPS.length },
            ]}
          />

          {/* ALL CUSTOMERS */}
          {directorySubTab === 'customers' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div
                className={`${
                  selectedCustomer ? 'lg:col-span-7' : 'lg:col-span-12'
                } bg-white rounded-2xl border border-[#E8E2DA] overflow-hidden`}
              >
                <div className="p-4 border-b border-[#E8E2DA] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#14110F]">
                      Registered Customers ({filteredCustomers.length})
                    </h2>
                    <p className="text-xs text-[#6B645E]">
                      Click View on any customer to inspect their bookings, addresses, and appliances
                    </p>
                  </div>
                  <input
                    type="search"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search name, phone, email, or area..."
                    aria-label="Search customers"
                    className="w-full sm:w-72 px-3.5 py-2 rounded-full border border-[#E8E2DA] bg-[#FAF8F5] text-xs"
                  />
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF8F5] text-[#6B645E] border-b border-[#E8E2DA]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Customer</th>
                        <th className="py-3 px-4 font-semibold">Contact</th>
                        <th className="py-3 px-4 font-semibold">Area</th>
                        <th className="py-3 px-4 font-semibold text-right">Bookings</th>
                        <th className="py-3 px-4 font-semibold text-right">Wallet</th>
                        <th className="py-3 px-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E2DA]">
                      {filteredCustomers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-[#6B645E]">
                            No customers match your search.
                          </td>
                        </tr>
                      ) : (
                        filteredCustomers.map((cust) => {
                          const custBookings = bookings.filter((b) => b.customerId === cust.uid);
                          const isSelected = selectedCustomer?.uid === cust.uid;
                          return (
                            <tr
                              key={cust.uid}
                              className={`hover:bg-[#FAF8F5]/70 ${isSelected ? 'bg-[#F3E9DC]/40' : ''}`}
                            >
                              <td className="py-3 px-4">
                                <p className="font-bold text-[#14110F]">{cust.name}</p>
                                <p className="text-[11px] text-[#6B645E] font-mono">{cust.uid}</p>
                              </td>
                              <td className="py-3 px-4">
                                <p className="font-medium tabular-nums">{cust.phone}</p>
                                <p className="text-[11px] text-[#6B645E]">{cust.email}</p>
                              </td>
                              <td className="py-3 px-4">
                                {areasById[cust.areaId]?.name ?? cust.areaId}
                              </td>
                              <td className="py-3 px-4 text-right font-bold tabular-nums">
                                {custBookings.length}
                              </td>
                              <td className="py-3 px-4 text-right font-semibold tabular-nums">
                                {formatBdt(cust.walletBalance)}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCustomerId(cust.uid)}
                                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#14110F] text-white hover:bg-[#F2542D]"
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedCustomer && (
                <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-5">
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E8E2DA]">
                    <div>
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#F2542D]/12 text-[#D94323]">
                        Customer Profile
                      </span>
                      <h3 className="text-lg font-bold text-[#14110F] mt-1.5">
                        {selectedCustomer.name}
                      </h3>
                      <p className="text-xs text-[#6B645E] tabular-nums">
                        {selectedCustomer.phone} · {selectedCustomer.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCustomerId(null)}
                      aria-label="Close customer details"
                      className="p-1.5 rounded-full border border-[#E8E2DA] text-[#6B645E] hover:text-[#14110F]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs bg-[#FAF8F5] rounded-xl p-3 border border-[#E8E2DA] tabular-nums">
                    <div>
                      <span className="text-[#6B645E] block">Area</span>
                      <strong>{areasById[selectedCustomer.areaId]?.name ?? selectedCustomer.areaId}</strong>
                    </div>
                    <div>
                      <span className="text-[#6B645E] block">Wallet</span>
                      <strong>{formatBdt(selectedCustomer.walletBalance)}</strong>
                    </div>
                    <div>
                      <span className="text-[#6B645E] block">Ref Code</span>
                      <strong>{selectedCustomer.referralCode || '—'}</strong>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#14110F] mb-2">
                      Saved Addresses ({addresses.filter((a) => a.userId === selectedCustomer.uid).length})
                    </h4>
                    <div className="space-y-1.5">
                      {addresses.filter((a) => a.userId === selectedCustomer.uid).length === 0 ? (
                        <p className="text-xs text-[#6B645E]">No saved addresses.</p>
                      ) : (
                        addresses
                          .filter((a) => a.userId === selectedCustomer.uid)
                          .map((addr) => (
                            <div
                              key={addr.id}
                              className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] text-xs"
                            >
                              <p className="font-semibold text-[#14110F]">{addr.label}</p>
                              <p className="text-[#6B645E]">{addr.line}</p>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#14110F] mb-2">
                      Appliances ({appliances.filter((a) => a.userId === selectedCustomer.uid).length})
                    </h4>
                    <div className="space-y-1.5">
                      {appliances.filter((a) => a.userId === selectedCustomer.uid).length === 0 ? (
                        <p className="text-xs text-[#6B645E]">No appliances tracked.</p>
                      ) : (
                        appliances
                          .filter((a) => a.userId === selectedCustomer.uid)
                          .map((app) => (
                            <div
                              key={app.id}
                              className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] text-xs flex justify-between"
                            >
                              <span>
                                <strong>{app.brand}</strong> {app.type}
                              </span>
                              <span className="text-[#0F5132] font-semibold">
                                {app.amcActive ? 'AMC' : 'Standard'}
                              </span>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#14110F] mb-2">
                      Bookings ({bookings.filter((b) => b.customerId === selectedCustomer.uid).length})
                    </h4>
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {bookings.filter((b) => b.customerId === selectedCustomer.uid).length === 0 ? (
                        <p className="text-xs text-[#6B645E]">No bookings yet.</p>
                      ) : (
                        bookings
                          .filter((b) => b.customerId === selectedCustomer.uid)
                          .map((b) => (
                            <div
                              key={b.id}
                              className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] text-xs flex items-center justify-between gap-2"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold tabular-nums">{b.id}</span>
                                  <BookingStatusBadge status={b.status} />
                                </div>
                                <p className="text-[#6B645E] mt-0.5">
                                  {servicesById[b.serviceId]?.name} · {b.applianceLabel}
                                </p>
                              </div>
                              <strong className="tabular-nums">{formatBdt(b.pricing.total)}</strong>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ALL TECHNICIANS */}
          {directorySubTab === 'technicians' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div
                className={`${
                  selectedTech ? 'lg:col-span-7' : 'lg:col-span-12'
                } bg-white rounded-2xl border border-[#E8E2DA] overflow-hidden`}
              >
                <div className="p-4 border-b border-[#E8E2DA] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#14110F]">
                      All Technicians ({filteredTechnicians.length})
                    </h2>
                    <p className="text-xs text-[#6B645E]">
                      Inspect technician details, assigned jobs, and verify or unverify profiles
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="search"
                      value={techSearch}
                      onChange={(e) => setTechSearch(e.target.value)}
                      placeholder="Search technician, skill, or area..."
                      aria-label="Search technicians"
                      className="w-56 px-3.5 py-2 rounded-full border border-[#E8E2DA] bg-[#FAF8F5] text-xs"
                    />
                    <select
                      value={techFilter}
                      aria-label="Filter technicians"
                      onChange={(e) =>
                        setTechFilter(e.target.value as 'all' | 'online' | 'verified' | 'unverified')
                      }
                      className="px-3 py-2 rounded-full border border-[#E8E2DA] bg-[#FAF8F5] text-xs font-semibold"
                    >
                      <option value="all">All ({TECHNICIANS.length})</option>
                      <option value="online">Online Only</option>
                      <option value="verified">Verified</option>
                      <option value="unverified">Pending Verification</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF8F5] text-[#6B645E] border-b border-[#E8E2DA]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Technician</th>
                        <th className="py-3 px-4 font-semibold">Area & Tier</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Rating / Jobs</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E2DA]">
                      {filteredTechnicians.map((tech) => {
                        const online = isTechnicianOnline(tech.id, tech.isOnline);
                        const isSelected = selectedTech?.id === tech.id;
                        return (
                          <tr
                            key={tech.id}
                            className={`hover:bg-[#FAF8F5]/70 ${isSelected ? 'bg-[#F3E9DC]/40' : ''}`}
                          >
                            <td className="py-3 px-4">
                              <p className="font-bold text-[#14110F]">{tech.name}</p>
                              <p className="text-[11px] text-[#6B645E]">{tech.specialty}</p>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium">
                                {areasById[tech.primaryAreaId]?.name ?? tech.primaryAreaId}
                              </p>
                              <p className="text-[11px] text-[#6B645E]">{tech.tier} Tier</p>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-wrap gap-1">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                    online
                                      ? 'bg-[#0F5132]/12 text-[#0F5132]'
                                      : 'bg-neutral-100 text-[#6B645E]'
                                  }`}
                                >
                                  {online ? 'Online' : 'Offline'}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                    tech.isVerified
                                      ? 'bg-emerald-50 text-[#0F5132]'
                                      : 'bg-amber-50 text-amber-800'
                                  }`}
                                >
                                  {tech.isVerified ? 'Verified' : 'Unverified'}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right tabular-nums">
                              <p className="font-bold">{tech.rating.toFixed(1)}★</p>
                              <p className="text-[11px] text-[#6B645E]">{tech.jobsCompleted} jobs</p>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await toggleTechnicianVerified(tech.id);
                                    pushToast(
                                      tech.isVerified
                                        ? `Unverified ${tech.name}`
                                        : `Verified ${tech.name}`,
                                      'success',
                                    );
                                  }}
                                  className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold border border-[#E8E2DA] bg-white hover:border-[#14110F]/40"
                                >
                                  {tech.isVerified ? 'Unverify' : 'Verify'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSelectedTechId(tech.id)}
                                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#14110F] text-white hover:bg-[#F2542D]"
                                >
                                  View
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedTech && (() => {
                const linkedUser = users.find((u) => u.technicianId === selectedTech.id);
                const techBookings = bookings.filter((b) => b.technicianId === selectedTech.id);
                return (
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-5">
                    <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E8E2DA]">
                      <div>
                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#0F5132]/12 text-[#0F5132]">
                          {selectedTech.tier} Technician
                        </span>
                        <h3 className="text-lg font-bold text-[#14110F] mt-1.5">
                          {selectedTech.name}
                        </h3>
                        <p className="text-xs text-[#6B645E]">{selectedTech.specialty}</p>
                        {linkedUser && (
                          <p className="text-xs text-[#0F5132] font-medium mt-1 tabular-nums">
                            Account: {linkedUser.phone} · {linkedUser.email}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedTechId(null)}
                        aria-label="Close technician details"
                        className="p-1.5 rounded-full border border-[#E8E2DA] text-[#6B645E] hover:text-[#14110F]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-[#6B645E] leading-relaxed">{selectedTech.bio}</p>

                    <div className="grid grid-cols-3 gap-2 text-xs bg-[#FAF8F5] rounded-xl p-3 border border-[#E8E2DA] tabular-nums">
                      <div>
                        <span className="text-[#6B645E] block">Rating</span>
                        <strong>{selectedTech.rating.toFixed(1)}★ ({selectedTech.ratingCount})</strong>
                      </div>
                      <div>
                        <span className="text-[#6B645E] block">Accept Rate</span>
                        <strong>{selectedTech.acceptanceRate}%</strong>
                      </div>
                      <div>
                        <span className="text-[#6B645E] block">Experience</span>
                        <strong>{selectedTech.experienceYears} yrs</strong>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-[#14110F] mb-2">Covered Dhaka Areas</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedTech.areaIds.map((aId) => (
                          <span
                            key={aId}
                            className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E8E2DA] text-[11px] font-medium"
                          >
                            {areasById[aId]?.name ?? aId}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-[#14110F] mb-2">
                        Assigned Jobs ({techBookings.length})
                      </h4>
                      <div className="space-y-2 max-h-52 overflow-y-auto">
                        {techBookings.length === 0 ? (
                          <p className="text-xs text-[#6B645E]">No assigned bookings yet.</p>
                        ) : (
                          techBookings.map((b) => (
                            <div
                              key={b.id}
                              className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] text-xs flex items-center justify-between gap-2"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold tabular-nums">{b.id}</span>
                                  <BookingStatusBadge status={b.status} />
                                </div>
                                <p className="text-[#6B645E] mt-0.5">
                                  {b.customerName} · {areasById[b.address.areaId]?.name}
                                </p>
                              </div>
                              <strong className="tabular-nums">{formatBdt(b.pricing.total)}</strong>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ALL SHOPS */}
          {directorySubTab === 'shops' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SHOPS.map((shop) => (
                <div
                  key={shop.id}
                  className="bg-white rounded-2xl border border-[#E8E2DA] p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#334155]">
                      {areasById[shop.primaryAreaId]?.name ?? shop.primaryAreaId}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        shop.isVerified
                          ? 'bg-[#0F5132]/12 text-[#0F5132]'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {shop.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#14110F]">{shop.name}</h3>
                  <p className="text-xs text-[#6B645E]">{shop.address}</p>
                  <div className="pt-2 border-t border-[#E8E2DA] flex items-center justify-between text-xs tabular-nums">
                    <span>
                      ★ {shop.rating.toFixed(1)} ({shop.ratingCount})
                    </span>
                    <span className="text-[#6B645E]">
                      {shop.staffIds.length} staff · {shop.jobsCompleted} jobs
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. APPROVALS & TRUST */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          <SectionTabs
            value={approvalsSubTab}
            onChange={setApprovalsSubTab}
            tabs={[
              { id: 'verifications', label: 'Partner Verification', badge: pendingVerCount },
              { id: 'payouts', label: 'Payout Requests', badge: pendingPayoutCount },
              { id: 'moderation', label: 'Reviews & Audit Log' },
            ]}
          />

          {approvalsSubTab === 'verifications' && (
            <div className="bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-3">
              <h2 className="text-base font-bold text-[#14110F]">
                NID & Trade License Queue
              </h2>
              {pendingVerifications.map((ver) => (
                <div
                  key={ver.id}
                  className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#14110F] text-white">
                        {ver.entityType}
                      </span>
                      <span className="text-sm font-bold text-[#14110F]">{ver.name}</span>
                    </div>
                    <p className="text-xs text-[#6B645E] mt-1">
                      {ver.specialty} · {areasById[ver.areaId]?.name} · {ver.phone}
                    </p>
                    <p className="text-xs font-medium text-[#0F5132] mt-0.5">
                      Docs: {ver.documentLabel}
                    </p>
                  </div>

                  {ver.status === 'pending' ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          resolveVerification(ver.id, 'approved', adminName);
                          pushToast(`Approved ${ver.name}`, 'success');
                        }}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-semibold bg-[#0F5132] text-white"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resolveVerification(ver.id, 'rejected', adminName);
                          pushToast(`Rejected ${ver.name}`);
                        }}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-semibold border border-red-200 text-[#D92D20]"
                      >
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                        ver.status === 'approved'
                          ? 'bg-[#0F5132]/12 text-[#0F5132]'
                          : 'bg-red-50 text-[#D92D20]'
                      }`}
                    >
                      {ver.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {approvalsSubTab === 'payouts' && (
            <div className="bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-3">
              <h2 className="text-base font-bold text-[#14110F]">Payout Approval Queue</h2>
              {payouts.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#14110F]">
                      {p.payeeName} ({p.payeeType})
                    </p>
                    <p className="text-[#6B645E] uppercase">
                      {p.id} · {p.method} · {p.accountMask}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 tabular-nums">
                    <strong className="text-sm">{formatBdt(p.amount)}</strong>
                    {p.status === 'pending' ? (
                      <button
                        type="button"
                        onClick={() => {
                          updatePayoutStatus(p.id, 'paid', adminName);
                          pushToast(`Marked payout ${p.id} as Paid`, 'success');
                        }}
                        className="px-4 py-1.5 rounded-full font-semibold bg-[#0F5132] text-white"
                      >
                        Approve & Pay
                      </button>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-[#0F5132]/12 text-[#0F5132] font-semibold capitalize">
                        {p.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {approvalsSubTab === 'moderation' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-3">
                <h2 className="text-base font-bold text-[#14110F]">Reviews Moderation</h2>
                {REVIEWS.slice(0, 6).map((r) => {
                  const hidden = hiddenReviewIds.includes(r.id);
                  return (
                    <div
                      key={r.id}
                      className={`p-3.5 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                        hidden
                          ? 'bg-neutral-50 border-neutral-200 opacity-65'
                          : 'bg-[#FAF8F5] border-[#E8E2DA]'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-[#14110F]">
                          {r.customerName} ({r.customerArea}) · {r.rating}★
                        </p>
                        <p className="text-[#6B645E] mt-0.5">{r.comment}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          toggleReviewHidden(r.id, adminName);
                          pushToast(hidden ? 'Review restored' : 'Review hidden');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E8E2DA] bg-white font-semibold shrink-0"
                      >
                        {hidden ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                        {hidden ? 'Restore' : 'Hide'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8E2DA] p-6 space-y-3">
                <h2 className="text-base font-bold text-[#14110F]">
                  Audit Log ({auditLogs.length})
                </h2>
                <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                  {auditLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#14110F]">{entry.action}</span>
                        <span className="text-[11px] text-[#6B645E] tabular-nums">
                          {new Date(entry.at).toLocaleString('en-GB', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                      <p className="font-semibold text-[#F2542D] mt-0.5">{entry.target}</p>
                      <p className="text-[#6B645E] mt-0.5">{entry.detail}</p>
                      <p className="text-[11px] text-[#6B645E] mt-1">By: {entry.actorName}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. RATES & PROMOS */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <SectionTabs
            value={settingsSubTab}
            onChange={setSettingsSubTab}
            tabs={[
              { id: 'rules', label: 'Dispatch & Commission' },
              { id: 'rates', label: 'Service Price Bounds' },
              { id: 'coupons', label: 'Promo Coupons', badge: coupons.length },
            ]}
          />

          {settingsSubTab === 'rules' && (
            <div className="bg-white rounded-2xl border border-[#E8E2DA] p-6 max-w-xl space-y-4">
              <h2 className="text-base font-bold text-[#14110F] flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#F2542D]" aria-hidden="true" />
                Commission & Dispatch Rules
              </h2>
              <div>
                <label htmlFor="adm-comm" className="block text-xs font-semibold mb-1">
                  Platform Commission (%)
                </label>
                <input
                  id="adm-comm"
                  type="number"
                  min={5}
                  max={35}
                  value={platformSettings.commissionRate}
                  onChange={(e) =>
                    updatePlatformSettings({ commissionRate: Number(e.target.value) || 18 }, adminName)
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="adm-rad" className="block text-xs font-semibold mb-1">
                  Search Radius (km)
                </label>
                <input
                  id="adm-rad"
                  type="number"
                  min={2}
                  max={20}
                  value={platformSettings.searchRadiusKm}
                  onChange={(e) =>
                    updatePlatformSettings({ searchRadiusKm: Number(e.target.value) || 6 }, adminName)
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="adm-timeout" className="block text-xs font-semibold mb-1">
                  Offer Timeout (seconds)
                </label>
                <input
                  id="adm-timeout"
                  type="number"
                  min={30}
                  max={300}
                  value={platformSettings.offerTimeoutSec}
                  onChange={(e) =>
                    updatePlatformSettings(
                      { offerTimeoutSec: Number(e.target.value) || 90 },
                      adminName,
                    )
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-sm tabular-nums"
                />
              </div>
              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] text-xs cursor-pointer">
                <div>
                  <p className="font-bold text-[#14110F]">Peak Demand Surge (1.15×)</p>
                  <p className="text-[#6B645E]">Apply seasonal surge pricing during peak hours</p>
                </div>
                <input
                  type="checkbox"
                  checked={platformSettings.surgeEnabled}
                  onChange={(e) =>
                    updatePlatformSettings({ surgeEnabled: e.target.checked }, adminName)
                  }
                  className="w-4 h-4 accent-[#F2542D]"
                />
              </label>
            </div>
          )}

          {settingsSubTab === 'rates' && (
            <div className="bg-white rounded-2xl border border-[#E8E2DA] p-6">
              <h2 className="text-base font-bold text-[#14110F] mb-4">
                Service Price Limits (BDT ৳)
              </h2>
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {SERVICES.slice(0, 10).map((svc) => {
                  const lim = servicePriceLimits[svc.id] ?? {
                    minPrice: svc.minPrice,
                    maxPrice: svc.maxPrice,
                    visitFee: svc.visitFee,
                  };
                  return (
                    <div
                      key={svc.id}
                      className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <p className="font-bold text-[#14110F] min-w-[160px]">{svc.name}</p>
                      <div className="flex items-center gap-2 tabular-nums">
                        <label className="text-[#6B645E]">
                          Visit
                          <input
                            type="number"
                            value={lim.visitFee}
                            onChange={(e) =>
                              updateServicePriceLimit(
                                svc.id,
                                { ...lim, visitFee: Number(e.target.value) || 0 },
                                adminName,
                              )
                            }
                            className="ml-1 w-16 px-2 py-1 rounded-lg border border-[#E8E2DA] bg-white font-bold"
                          />
                        </label>
                        <label className="text-[#6B645E]">
                          Min
                          <input
                            type="number"
                            value={lim.minPrice}
                            onChange={(e) =>
                              updateServicePriceLimit(
                                svc.id,
                                { ...lim, minPrice: Number(e.target.value) || 0 },
                                adminName,
                              )
                            }
                            className="ml-1 w-20 px-2 py-1 rounded-lg border border-[#E8E2DA] bg-white font-bold"
                          />
                        </label>
                        <label className="text-[#6B645E]">
                          Max
                          <input
                            type="number"
                            value={lim.maxPrice}
                            onChange={(e) =>
                              updateServicePriceLimit(
                                svc.id,
                                { ...lim, maxPrice: Number(e.target.value) || 0 },
                                adminName,
                              )
                            }
                            className="ml-1 w-20 px-2 py-1 rounded-lg border border-[#E8E2DA] bg-white font-bold"
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {settingsSubTab === 'coupons' && (
            <div className="bg-white rounded-2xl border border-[#E8E2DA] p-6 max-w-2xl space-y-4">
              <h2 className="text-base font-bold text-[#14110F]">Promo Coupons</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCouponCode.trim()) return;
                  createCoupon(
                    {
                      code: newCouponCode.trim().toUpperCase(),
                      type: newCouponType,
                      value: Number(newCouponVal) || 100,
                      minOrder: Number(newCouponMin) || 500,
                      expiresAt: '2027-12-31T23:59:59.000Z',
                      usageLimit: 500,
                      isActive: true,
                      description: `Promo ${newCouponCode.trim().toUpperCase()}`,
                    },
                    adminName,
                  );
                  setNewCouponCode('');
                  pushToast('Promo coupon published', 'success');
                }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                <input
                  type="text"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  placeholder="CODE200"
                  aria-label="New coupon code"
                  className="px-3 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-xs uppercase"
                />
                <select
                  value={newCouponType}
                  aria-label="Coupon type"
                  onChange={(e) => setNewCouponType(e.target.value as 'fixed' | 'percent')}
                  className="px-2 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-xs"
                >
                  <option value="fixed">৳ Fixed</option>
                  <option value="percent">% Off</option>
                </select>
                <input
                  type="number"
                  value={newCouponVal}
                  onChange={(e) => setNewCouponVal(e.target.value)}
                  aria-label="Coupon value"
                  className="px-3 py-2 rounded-xl border border-[#E8E2DA] bg-[#FAF8F5] text-xs tabular-nums"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#F2542D] text-white"
                >
                  Create Coupon
                </button>
              </form>
              <div className="space-y-2">
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2DA] flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#14110F]">
                        {c.code} · {c.type === 'fixed' ? formatBdt(c.value) : `${c.value}%`} off
                      </p>
                      <p className="text-[#6B645E] tabular-nums">
                        Used {c.usedCount}/{c.usageLimit}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCoupon(c.id, adminName)}
                      className={`px-3 py-1 rounded-full font-semibold ${
                        c.isActive
                          ? 'bg-[#0F5132]/12 text-[#0F5132]'
                          : 'bg-neutral-200 text-[#6B645E]'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
