const STATUS_FLOW = {
  PENDING: ['ASSIGNED'],
  ASSIGNED: ['IN_PROGRESS'],
  IN_PROGRESS: ['RESOLVED'],
  RESOLVED: ['CLOSED', 'REOPENED'],
  REOPENED: ['ASSIGNED'],
  CLOSED: [],
};

const canTransitionComplaint = (currentStatus, nextStatus) => {
  const allowedStatuses = STATUS_FLOW[currentStatus] || [];
  return allowedStatuses.includes(nextStatus);
};

module.exports = { STATUS_FLOW, canTransitionComplaint };