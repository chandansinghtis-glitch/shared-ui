/**
 * ==========================================================
 * MODULE BASE URLS
 * Used ONLY when navigating between modules
 * Example:
 * Dashboard -> Event
 * Event -> Orders
 * ==========================================================
 */

export const MODULE_URLS = {
  dashboard: "/admin/dashboard",
  event: "/admin/events",
  order: "/admin/orders",
  user: "/admin/users",
  marketing: "/admin/marketing",
  finance: "/admin/finance",
  reward: "/admin/referral-rewards",
};

/**
 * ==========================================================
 * DASHBOARD ROUTES
 * Internal routes inside Dashboard module
 * basename = /admin/dashboard
 * ==========================================================
 */
export const DASHBOARD_ROUTES = {
  HOME: "/home",
  ANALYTICS: "/analytics",
  SETTINGS: "/setting",
  HELP: "/help-center",
};

/**
 * ==========================================================
 * EVENT ROUTES
 * basename = /admin/events
 * ==========================================================
 */
export const EVENT_ROUTES = {
  EVENTS: "/all-events",

  CREATE_EVENT: "/eventcreate",
  EDIT_EVENT: (eventId) => `/eventcreate/${eventId}`,

  CATEGORIES: "/event-cats",
  LIVE_APPROVALS: "/live-approvals",

  REVENUE: (eventId) => `/event-revenue/${eventId}`,

  COUPONS: (eventId) => `/coupons/${eventId}`,

  SWAP_REQUESTS: "/swap-requests-list",

  SWAP_BOOKING: (swapId, eventId) =>
    `/swap-ticket-booking/${swapId}/${eventId}`,

  VENDORS: "/addon-vendors",

  VENDOR_DETAILS: (vendorId) =>
    `/addon-vendors/details/${vendorId}`,


  ORG_ADMIN_PAYOUT: "/stripe-connect",
};

/**
 * ==========================================================
 * ORDER ROUTES
 * basename = /admin/orders
 * ==========================================================
 */
export const ORDER_ROUTES = {
  ORDERS: "/all-orders",

  ORDER_CANCELATION_REQ: "/cacellation-requests",

  ORDER_SUPPORT_CANCELATION_REQ:
    "/support-cacellation-requests",

  ORDER_SWAP_REQ_LIST: "/swap-requests-list",
};

/**
 * ==========================================================
 * USER ROUTES
 * basename = /admin/users
 * ==========================================================
 */
export const USER_ROUTES = {
  USERS: "/all-users",

  STAFF: "/staffs",

  ROLES: "/roles",

  ORGANIZATIONS: "/organizations",
};

/**
 * ==========================================================
 * FINANCE ROUTES
 * basename = /admin/finance
 * ==========================================================
 */
export const FINANCE_ROUTES = {
  DASHBOARD: "/finance-data",
};

/**
 * ==========================================================
 * REFERRAL & REWARD ROUTES
 * basename = /admin/referal-rewards
 * ==========================================================
 */
export const REFERAL_REWARD_ROUTES = {
  PARTNERS: "/partners",

  REWARDS: "/rewards",

  REFERAL_PROMOTER: "/referral-promoter-center",
};

/**
 * ==========================================================
 * MARKETING ROUTES
 * basename = /admin/marketing
 * ==========================================================
 */
export const MARKETING_ROUTES = {
  FACEBOOK: "/facebook",

  FACEBOOK_ADS: "/facebook-ads",

  EMAIL: "/email",
  EMAIL_DASHBOARD: "/email/dashboard",
  EMAIL_BUYERS: "/email/buyers",
  EMAIL_CAMPAIGNS: "/email/campaigns",
  EMAIL_CREATE: "/email/create",
  EMAIL_TEMPLATES: "/email/templates",
  EMAIL_BALANCE: "/email/balance",
  EMAIL_REPORTS: "/email/reports",
  // Super admin
  EMAIL_ADMIN_PROVIDER: "/email-admin/provider",
  EMAIL_ADMIN_PRICING: "/email-admin/pricing",
  EMAIL_ADMIN_USAGE: "/email-admin/usage",
  EMAIL_ADMIN_TRANSACTIONS: "/email-admin/transactions",
  EMAIL_ADMIN_PROFIT: "/email-admin/profit",

  SMS: "/sms",
};