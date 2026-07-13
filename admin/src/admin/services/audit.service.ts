import type { AuditLog, AdminRole } from '../types/admin.types';
import { loadAdminData, saveAdminData } from '../hooks/useAdminStorage';
import { mockAuditLogs } from '../data/auditLogs.mock';

const AUDIT_LOGS_KEY = 'lk_admin_audit_logs';

export const auditService = {
  getLogs: (): AuditLog[] => {
    return loadAdminData<AuditLog[]>(AUDIT_LOGS_KEY, mockAuditLogs);
  },

  logAction: (
    adminId: string,
    adminName: string,
    adminRole: AdminRole,
    action: string,
    module: string,
    entityType: string,
    entityId: string,
    previousValue?: string,
    newValue?: string
  ): AuditLog => {
    const logs = loadAdminData<AuditLog[]>(AUDIT_LOGS_KEY, mockAuditLogs);
    const newLog: AuditLog = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      adminId,
      adminName,
      adminRole,
      action,
      module,
      entityType,
      entityId,
      previousValue,
      newValue,
      timestamp: new Date().toISOString(),
    };
    const updatedLogs = [newLog, ...logs];
    saveAdminData(AUDIT_LOGS_KEY, updatedLogs);
    return newLog;
  },
};
