import { prisma } from '../config/db.js';
export async function audit(req,operation,entityType,entityId=null,details=null) {
  await prisma.auditLog.create({ data:{ organizationId:req.user?.organizationId||null,userId:req.user?.id||null,operation,entityType,entityId,details,ipAddress:req.ip } });
}
