import type { UserReport, SupportTicket, BuyerEnquiry, ReportStatus, TicketStatus } from '../types/safety.types';
import { mockReports, mockSupportTickets, mockEnquiries } from '../data/safety.mock';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';
import type { AdminUser } from '../types/admin.types';
import { auditService } from './audit.service';
import { notificationsService } from './notifications.service';

const REPORTS_KEY = 'lk_admin_safety_reports';
const TICKETS_KEY = 'lk_admin_support_tickets';
const ENQUIRIES_KEY = 'lk_admin_buyer_enquiries';

export const safetyService = {
  getReports: (): UserReport[] => {
    return loadAdminData<UserReport[]>(REPORTS_KEY, mockReports);
  },

  getTickets: (): SupportTicket[] => {
    return loadAdminData<SupportTicket[]>(TICKETS_KEY, mockSupportTickets);
  },

  getEnquiries: (): BuyerEnquiry[] => {
    return loadAdminData<BuyerEnquiry[]>(ENQUIRIES_KEY, mockEnquiries);
  },

  updateReportStatus: (
    id: string,
    status: ReportStatus,
    notes: string,
    admin: AdminUser
  ): UserReport => {
    const reports = safetyService.getReports();
    const idx = reports.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error(`Report with ID ${id} not found`);

    const report = reports[idx];
    const prevStatus = report.status;

    const updated: UserReport = {
      ...report,
      status,
    };

    reports[idx] = updated;
    saveAdminData(REPORTS_KEY, reports);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Update Report Status: ${status}`,
      'safety',
      'report',
      id,
      prevStatus,
      status
    );

    notificationsService.addNotification(
      `Safety Report Resolved`,
      `Safety Report ${id} status updated to ${status} by ${admin.name}. Action: ${notes || 'Reviewed'}`,
      status === 'Resolved' ? 'success' : 'info'
    );

    return updated;
  },

  updateTicketStatus: (
    id: string,
    status: TicketStatus,
    notes: string,
    admin: AdminUser
  ): SupportTicket => {
    const tickets = safetyService.getTickets();
    const idx = tickets.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error(`Ticket with ID ${id} not found`);

    const ticket = tickets[idx];
    const prevStatus = ticket.status;

    const updated: SupportTicket = {
      ...ticket,
      status,
    };

    tickets[idx] = updated;
    saveAdminData(TICKETS_KEY, tickets);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Update Ticket Status: ${status} (Reason: ${notes || 'None'})`,
      'safety',
      'ticket',
      id,
      prevStatus,
      status
    );

    return updated;
  },

  assignTicket: (
    id: string,
    assignedTo: string,
    admin: AdminUser
  ): SupportTicket => {
    const tickets = safetyService.getTickets();
    const idx = tickets.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error(`Ticket with ID ${id} not found`);

    const ticket = tickets[idx];
    const prevAssign = ticket.assignedTo;

    const updated: SupportTicket = {
      ...ticket,
      assignedTo,
      status: 'In Progress',
    };

    tickets[idx] = updated;
    saveAdminData(TICKETS_KEY, tickets);

    auditService.logAction(
      admin.id,
      admin.name,
      admin.role,
      `Assign Support Ticket`,
      'safety',
      'ticket',
      id,
      prevAssign || 'Unassigned',
      assignedTo
    );

    return updated;
  },
};
export {};
