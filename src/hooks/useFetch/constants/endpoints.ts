const endpoints = {
  // User
  LOGIN: "api/auth-token/",
  POST_USER: "api/users/register/",
  PUT_PASSWORD: "api/users/change-password/",
  FORGOT_PASSWORD: "api/users/recovery-password/",
  GET_USERS: "api/users/",
  GET_USER: "api/users/",
  POST_TOUR_SEEN: "api/users/tours/$[1]/",
  PUT_USER: "api/users/",
  GET_ADMIN_EMAIL_PREFERENCES: "api/users/admin-email-preferences/",
  PUT_ADMIN_EMAIL_PREFERENCES: "api/users/admin-email-preferences/",
  GET_REFERRALS: "api/users/referral/",
  POST_REFERRAL: "api/users/referral/",

  // Location
  GET_LOCATIONS: "api/locations/",

  // COLLECTION (OLD)
  GET_MYCOLLECTION_ITEMS: "api/items/",
  EDIT_MYCOLLECTION_ITEM: "api/items/$[1]/",
  DELETE_MYCOLLECTION_ITEM: "api/items/$[1]/",

  // COLLECTION (NEW)
  GET_MYCOLLECTION_ELEMENTS: "api/elements/",
  POST_MYCOLLECTION_ELEMENTS: "api/elements/",
  PUT_MYCOLLECTION_ELEMENT: "api/elements/$[1]/",
  DELETE_MYCOLLECTION_ELEMENT: "api/elements/$[1]/",

  // MYITEMS
  GET_MYITEMS: "api/mathtrades/$[mathtradeId]/user-items/",
  POST_MYITEM: "api/mathtrades/$[mathtradeId]/user-elements/",
  PUT_MYITEM: "api/mathtrades/$[mathtradeId]/user-elements/$[1]/",
  DELETE_MYITEM_ELEMENT: "api/mathtrades/$[mathtradeId]/user-elements/$[1]/",
  DELETE_MYITEM: "api/mathtrades/$[mathtradeId]/user-items/$[1]/",
  // Own items with an open report the owner can see (AdvReportedItems)
  GET_MY_REPORTED_COUNT: "api/mathtrades/$[mathtradeId]/user-items/reported-count/",

  // ITEMS PREVIOUS MT
  GET_RECEIVED_COPIES: "api/mathtrades/$[mathtradeId]/received-copies/",
  GET_MYITEMS_PREVIOUSMT: "api/mathtrades/$[mathtradeId]/user-items/",
  POST_ITEM_PREVIOUSMT: "api/mathtrades/$[mathtradeId]/user-item-copy/",

  GET_MYITEM_GROUPS: "api/mathtrades/$[mathtradeId]/user-item-groups/",
  POST_MYITEM_GROUPS: "api/mathtrades/$[mathtradeId]/user-item-groups/",
  PUT_MYITEM_GROUPS: "api/mathtrades/$[mathtradeId]/user-item-groups/$[1]/",
  DELETE_MYITEM_GROUPS: "api/mathtrades/$[mathtradeId]/user-item-groups/$[1]/",
  PUBLISH_ITEM: "api/mathtrades/$[mathtradeId]/items/",
  UNPUBLISH_ITEM: "api/mathtrades/$[mathtradeId]/items/$[1]/",

  // ITEMS
  GET_ITEMS_LIST: "api/mathtrades/$[mathtradeId]/items/",
  GET_ITEM: "api/mathtrades/$[mathtradeId]/items/$[1]/",
  GET_ITEM_FROM_HISTORIAL: "api/mathtrades/$[1]/items/$[2]/",

  POST_VALUE_ITEMS: "api/mathtrades/$[mathtradeId]/item-values/",
  POST_CLEAR_VALUE_ITEMS: "api/mathtrades/$[mathtradeId]/item-values/clear/",

  // FILTERS
  GET_FILTER_ITEMS: "api/mathtrades/$[mathtradeId]/item-filters/",
  GET_FILTER_GAMES: "api/mathtrades/$[mathtradeId]/game-filters/",

  // Element
  PUT_ELEMENT: "api/elements/$[1]/",
  POST_ELEMENT: "api/elements/",
  DELETE_ELEMENT: "api/elements/$[1]/",

  // MATHTRADE: MYTAGS
  MYTAGS: "api/mathtrades/$[mathtradeId]/user-tags/",
  GET_MYTAG: "api/mathtrades/$[mathtradeId]/user-tags/$[1]/",
  POST_MYTAGS: "api/mathtrades/$[mathtradeId]/user-tags/",
  PUT_MYTAGS: "api/mathtrades/$[mathtradeId]/user-tags/$[1]/",
  DELETE_MYTAGS: "api/mathtrades/$[mathtradeId]/user-tags/$[1]/",
  POST_TAG_CONSOLIDATE: "api/mathtrades/$[mathtradeId]/user-tags/$[1]/consolidate/",
  POST_TAG_UNCONSOLIDATE: "api/mathtrades/$[mathtradeId]/user-tags/$[1]/unconsolidate/",
  COMMIT_CHANGES: "api/mathtrades/$[mathtradeId]/user-commit/",

  // GAMES
  GET_GAMES_LIST: "api/mathtrades/$[mathtradeId]/games/",
  GET_GAME: "api/mathtrades/$[mathtradeId]/games/$[1]/",

  // WANTS
  MYWANTS: "api/mathtrades/$[mathtradeId]/user-want-groups/",
  GET_MYWANTS_DUPLICATES:
    "api/mathtrades/$[mathtradeId]/user-want-groups/duplicates/",
  GET_WANT: "api/mathtrades/$[mathtradeId]/user-want-groups/$[1]/",
  POST_MYWANTS: "api/mathtrades/$[mathtradeId]/user-want-groups/",
  PUT_MYWANTS: "api/mathtrades/$[mathtradeId]/user-want-groups/$[1]/",
  PUT_MYWANTS_BATCH: "api/mathtrades/$[mathtradeId]/user-want-groups-list/",
  DELETE_MYWANTS: "api/mathtrades/$[mathtradeId]/user-want-groups/$[1]/",

  // NOTIFICATIONS
  GET_NOTIFICATIONS: "api/notifications/",
  PUT_NOTIFICATION: "api/notifications/$[1]/",
  POST_NOTIFICATIONS_BULK: "api/notifications-bulk/",

  // MATHTRADE
  GET_MATHTRADES: "api/mathtrades/",
  GET_MATHTRADE: "api/mathtrades/$[mathtradeId]/",
  GET_CURRENT_MATHTRADE: "api/mathtrades/current/",
  GET_MATHTRADE_USER: "api/mathtrades/$[mathtradeId]/users/$[1]/",
  GET_MATHTRADE_USERS: "api/mathtrades/$[mathtradeId]/users/",

  // MATHTRADE: MYDATA
  SINGIN_MATHTRADE: "api/mathtrades/$[mathtradeId]/members/",
  EDIT_MYDATA_MATHTRADE: "api/mathtrades/$[mathtradeId]/members/$[1]/",
  GET_MYDATA_MATHTRADE: "api/mathtrades/$[mathtradeId]/members/$[1]/",
  POST_CONTRIBUTION: "api/mathtrades/$[mathtradeId]/contributions/",
  GET_CONTRIBUTIONS: "api/mathtrades/$[1]/contributions/",
  GET_CONTRIBUTION_RECEIPT: "api/mathtrades/$[1]/contributions/$[2]/receipt/",
  POST_CONTRIBUTION_APPROVE: "api/mathtrades/$[1]/contributions/$[2]/approve/",
  POST_CONTRIBUTION_REJECT: "api/mathtrades/$[1]/contributions/$[2]/reject/",
  POST_CONTRIBUTION_APPROVE_MANUAL: "api/mathtrades/$[1]/contributions/approve-without-receipt/",
  POST_CONTRIBUTION_UNDO_MANUAL: "api/mathtrades/$[1]/contributions/$[2]/undo-manual/",
  GET_RULES_QUESTIONS: "api/rules-questions/",
  POST_RULES_QUESTION: "api/rules-questions/",
  PUT_RULES_QUESTION: "api/rules-questions/$[1]/",
  GET_RULES_QUIZ: "api/mathtrades/$[mathtradeId]/rules-quiz/",
  POST_RULES_QUIZ_START: "api/mathtrades/$[mathtradeId]/rules-quiz/start/",
  POST_RULES_QUIZ_SUBMIT: "api/mathtrades/$[mathtradeId]/rules-quiz/submit/",
  SIGNOUT_MYDATA_MATHTRADE: "api/mathtrades/$[mathtradeId]/members/$[1]/",

  GET_MATHTRADE_STATS: "api/mathtrades/$[mathtradeId]/stats/",

  // MATHTRADE: ADMIN PANEL
  PATCH_MATHTRADE_ADMIN: "api/mathtrades/$[1]/",
  POST_MATHTRADE_ADMIN: "api/mathtrades/",
  POST_MATHTRADE_RULEBOOK: "api/mathtrades/$[1]/rulebook/",
  GET_CONTRIBUTION_ACCOUNTS: "api/mathtrades/$[1]/contribution-accounts/",
  POST_CONTRIBUTION_ACCOUNT: "api/mathtrades/$[1]/contribution-accounts/",
  PUT_CONTRIBUTION_ACCOUNT: "api/mathtrades/$[1]/contribution-accounts/$[2]/",
  DELETE_CONTRIBUTION_ACCOUNT: "api/mathtrades/$[1]/contribution-accounts/$[2]/",

  // FAVORITES (games, per user, across editions)
  GET_FAVORITES: "api/favorites/games/",
  POST_FAVORITE: "api/favorites/games/",
  DELETE_FAVORITE: "api/favorites/games/$[1]/",
  IMPORT_FAVORITES_BGG: "api/favorites/games/import-bgg/",
  // BAN
  GET_BANS: "api/bans/users/",
  POST_BAN: "api/bans/",
  POST_BAN_BULK: "api/bans/bulk/",
  POST_BAN_BULK_DELETE: "api/bans/bulk-delete/",
  DELETE_BAN_USER: "api/bans/users/$[1]/",
  DELETE_BAN_ITEM: "api/bans/items/$[1]/",
  DELETE_BAN_GAME: "api/bans/games/$[1]/",
  DELETE_BANNED_GAMES_ALL: "api/bans/games/all/",
  DELETE_BANNED_ITEMS_ALL: "api/bans/items/all/",

  AUTOCOMPLETE_WANTS: "api/mathtrades/$[mathtradeId]/user-want-groups-match/",
  GET_MT_RESULTS: "api/mathtrades/$[mathtradeId]/results/",
  GET_MT_RESULTS_HISTORIAL: "api/mathtrades/$[1]/results/",
  GET_MT_CHAINS: "api/mathtrades/$[mathtradeId]/chains/",
  GET_RESULTS_SUMMARY: "api/mathtrades/$[mathtradeId]/results-summary/",
  GET_PROVISIONAL_RESULTS: "api/mathtrades/$[mathtradeId]/provisional-results/",
  GET_WANTS_OFFERED: "api/mathtrades/$[mathtradeId]/wants-offered/",
  GET_SELF_EXCLUDED: "api/mathtrades/$[mathtradeId]/self-excluded/",
  GET_SHIPPING_ROUTES: "api/mathtrades/$[mathtradeId]/shipping-routes/",
  POST_SHIPPING_LABELS_PUBLISH: "api/mathtrades/$[mathtradeId]/shipping-routes/publish/",
  DELETE_SHIPPING_LABELS_PUBLISH: "api/mathtrades/$[mathtradeId]/shipping-routes/publish/",
  GET_MY_SHIPPING_LABELS: "api/mathtrades/$[mathtradeId]/shipping-labels/mine/",
  GET_ACCOUNTING: "api/mathtrades/$[1]/accounting/",
  GET_ACCOUNTING_MOVEMENTS: "api/mathtrades/$[1]/accounting/movements/",
  GET_MANUAL_MOVEMENTS: "api/mathtrades/$[1]/manual-movements/",
  POST_MANUAL_MOVEMENT: "api/mathtrades/$[1]/manual-movements/",
  PATCH_MANUAL_MOVEMENT: "api/mathtrades/$[1]/manual-movements/$[2]/",
  DELETE_MANUAL_MOVEMENT: "api/mathtrades/$[1]/manual-movements/$[2]/",
  GET_PAYMENTS_ADMIN: "api/mathtrades/$[mathtradeId]/payments/",
  PATCH_PAYMENTS_ADMIN: "api/mathtrades/$[mathtradeId]/payments/",
  POST_PAYMENTS_RECOMPUTE: "api/mathtrades/$[mathtradeId]/payments/recompute/",
  POST_PAYMENTS_EMAIL_TEST: "api/mathtrades/$[mathtradeId]/payments/email-test/",
  POST_PAYMENTS_PUBLISH: "api/mathtrades/$[mathtradeId]/payments/publish/",
  DELETE_PAYMENTS_PUBLISH: "api/mathtrades/$[mathtradeId]/payments/publish/",
  GET_PAYMENTS_PREVIEW: "api/mathtrades/$[mathtradeId]/payments/preview/",
  GET_PAYMENTS_MEMBERS: "api/mathtrades/$[mathtradeId]/payments/members/",
  GET_MY_PAYMENTS: "api/mathtrades/$[mathtradeId]/my-payments/",
  GET_MY_REFUND_ACCOUNT: "api/mathtrades/$[mathtradeId]/my-refund-account/",
  PUT_MY_REFUND_ACCOUNT: "api/mathtrades/$[mathtradeId]/my-refund-account/",
  POST_MY_REFUND_DONATION: "api/mathtrades/$[mathtradeId]/my-refund-donation/",
  POST_PAYMENT_DONATION_UNDO: "api/mathtrades/$[1]/payments/donations/$[2]/undo/",
  GET_PAYMENT_REFUNDS: "api/mathtrades/$[1]/payments/refunds/",
  POST_PAYMENT_REFUND_MARK: "api/mathtrades/$[1]/payments/refunds/$[2]/mark-refunded/",
  POST_PAYMENT_REFUND_UNDO: "api/mathtrades/$[1]/payments/refunds/$[2]/undo-refunded/",
  POST_PAYMENT_RECEIPT: "api/mathtrades/$[mathtradeId]/payment-receipts/",
  POST_REMITO_RECEIPT: "api/mathtrades/$[mathtradeId]/remito-receipts/",
  GET_REMITO_RECEIPT_FILE: "api/mathtrades/$[1]/remito-receipts/$[2]/receipt/",
  GET_REMITO_RECEIPTS: "api/mathtrades/$[1]/remito-receipts/",
  POST_REMITO_RECEIPT_APPROVE: "api/mathtrades/$[1]/remito-receipts/$[2]/approve/",
  POST_REMITO_RECEIPT_REJECT: "api/mathtrades/$[1]/remito-receipts/$[2]/reject/",
  POST_REMITO_RECEIPT_UNDO: "api/mathtrades/$[1]/remito-receipts/$[2]/undo/",
  GET_PAYMENT_RECEIPTS: "api/mathtrades/$[1]/payment-receipts/",
  GET_PAYMENT_RECEIPT_FILE: "api/mathtrades/$[1]/payment-receipts/$[2]/receipt/",
  POST_PAYMENT_RECEIPT_APPROVE: "api/mathtrades/$[1]/payment-receipts/$[2]/approve/",
  POST_PAYMENT_RECEIPT_REJECT: "api/mathtrades/$[1]/payment-receipts/$[2]/reject/",
  POST_PAYMENT_RECEIPT_UNDO: "api/mathtrades/$[1]/payment-receipts/$[2]/undo/",
  GET_REMITOS: "api/mathtrades/$[mathtradeId]/remitos/",
  POST_REMITO: "api/mathtrades/$[mathtradeId]/remitos/",
  GET_REMITO_ELIGIBLE_BOXES: "api/mathtrades/$[mathtradeId]/remitos/eligible-boxes/",
  GET_REMITO: "api/mathtrades/$[1]/remitos/$[2]/",
  PATCH_REMITO: "api/mathtrades/$[1]/remitos/$[2]/",
  DELETE_REMITO: "api/mathtrades/$[1]/remitos/$[2]/",
  GET_REMITO_FILE: "api/mathtrades/$[1]/remitos/$[2]/file/",
  POST_REMITO_EMAIL_TEST: "api/mathtrades/$[1]/remitos/$[2]/email-test/",
  GET_SHIPPING_TABLES: "api/mathtrades/$[mathtradeId]/tables/",
  POST_SHIPPING_TABLES: "api/mathtrades/$[mathtradeId]/tables/",
  ADMIN_GET_USERS: "api/mathtrades/$[mathtradeId]/admin-users/",
  ADMIN_GET_USER: "api/mathtrades/$[mathtradeId]/admin-users/$[1]/",
  ADMIN_GET_USER_ITEMS: "api/mathtrades/$[mathtradeId]/admin-users/$[1]/items/",
  ADMIN_GET_NEW_USER_IDS: "api/mathtrades/$[mathtradeId]/admin-users/new-ids/",
  ADMIN_GET_USER_SANCTIONS: "api/mathtrades/$[mathtradeId]/admin-users/users/$[1]/sanctions/",
  POST_ADMIN_USER_SANCTION: "api/mathtrades/$[mathtradeId]/admin-users/users/$[1]/sanctions/",
  POST_ADMIN_USER_SANCTION_LIFT: "api/mathtrades/$[mathtradeId]/admin-users/users/$[1]/sanctions/$[2]/lift/",
  ADMIN_GET_SANCTIONED_USERS: "api/mathtrades/$[mathtradeId]/admin-users/sanctioned/",
  ADMIN_SEARCH_USERS: "api/mathtrades/$[mathtradeId]/admin-users/search/",
  POST_ADMIN_USER_REINSTATE: "api/mathtrades/$[1]/admin-users/$[2]/reinstate/",
  POST_SELF_EXCLUDE: "api/mathtrades/$[mathtradeId]/self-exclude/",

  // IMAGES
  POST_IMAGE: "api/users/images/",

  // BUG REPORTS
  POST_BUG_REPORT: "api/bug-reports/",

  // MEMARDIUMS
  MEMARDIUMS: "api/news/",

  // COMMENTS
  GET_COMMENTS: "api/mathtrades/$[mathtradeId]/items/$[1]/comments/",
  POST_COMMENT: "api/mathtrades/$[mathtradeId]/items/$[1]/comments/",
  PUT_COMMENT: "api/mathtrades/$[mathtradeId]/items/$[1]/comments/$[2]/",
  DELETE_COMMENT: "api/mathtrades/$[mathtradeId]/items/$[1]/comments/$[2]/",

  // POST MT
  POST_MT: "api/mathtrades/$[mathtradeId]/post-items/",

  GET_PRICES: "api/mathtrades/$[mathtradeId]/prices/",
  POST_IMG_PRICES: "api/mathtrades/$[mathtradeId]/prices/",

  // FAQS
  GET_FAQS: "api/faqs/",

  // DELIVERY REPORTS (problem with a received game)
  POST_DELIVERY_REPORT: "api/mathtrades/$[mathtradeId]/results/$[1]/delivery-report/",
  GET_MY_REPORTS: "api/reports/mine/", // ?role=made|received
  GET_DELIVERY_REPORTS: "api/mathtrades/$[mathtradeId]/delivery-reports/",
  GET_DELIVERY_REPORT: "api/mathtrades/$[mathtradeId]/delivery-reports/$[1]/",
  POST_DELIVERY_REPORT_COMMENT: "api/mathtrades/$[mathtradeId]/delivery-reports/$[1]/comments/",
  POST_DELIVERY_REPORT_CLOSE: "api/mathtrades/$[mathtradeId]/delivery-reports/$[1]/close/",

  // REPORT
  POST_REPORT: "api/reports/",
  GET_ITEM_REPORT_CONTEXT: "api/reports/item-context/", // ?item=<id>
  ADMIN_GET_REPORTS: "api/reports/",
  GET_GROUPED_REPORTS: "api/reports/grouped/",
  ADMIN_GET_REPORT: "api/reports/$[1]/",
  ADMIN_RESOLVE_REPORT: "api/reports/$[1]/resolve/",
  ADMIN_DELETE_REPORT: "api/reports/$[1]/",
  // One report shaped for the viewer (staff / item owner / reporter): the
  // report permalink, `/mathtrade?report=<id>`.
  GET_REPORT_VIEW: "api/reports/$[1]/view/",
  // Report thread: staff, or the item owner on a staff report they can see.
  GET_REPORT_COMMENTS: "api/reports/$[1]/comments/",
  POST_REPORT_COMMENT: "api/reports/$[1]/comments/",
  // math_admin: make an internal (logistics) report visible to the owner.
  ADMIN_SHARE_REPORT: "api/reports/$[1]/share-with-owner/",

  // https://api.mathtrade.com.ar/api/mathtrades/1/user-want-groups/
  // https://api.mathtrade.com.ar/api/mathtrades/1/user-want-groups/1/
  /*
  {
    "name": "",
    "bgg_id": "",
    "want_ids": [],
    "item_ids": []
}
  

  
  */

  PUT_RECEIVED: "api/mathtrades/$[mathtradeId]/results/$[1]/",

  // VOTACION
  GET_VOTACION: "api/surveys/",
  POST_VOTACION: "api/surveys/answers/",
  GET_VOTACION_RESULTS: "api/surveys/results/",

  BGG_GET_USER: "api/bgg/user/$[1]/",
  BGG_GET_GAMES: "api/bgg/games/",
  BGG_GET_GAME: "api/bgg/games/$[1]/",
} satisfies Record<string, string>;

export default endpoints;
