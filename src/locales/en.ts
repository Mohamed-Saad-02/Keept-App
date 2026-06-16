export const en = {
  common: {
    income: "Income",
    expenses: "Expenses",
    remaining: "Remaining",
    spent: "Spent",
    total: "Total",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    update: "Update",
    add: "Add",
    loading: "Loading...",
    all: "All",
    today: "Today",
    yesterday: "Yesterday",
    unauthorized: "Unauthorized",
    error: "Error",
    success: "Success",
    uncategorized: "Uncategorized",
    days: {
      sunday: "Sunday",
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
      saturday: "Saturday",
    },
  },
  tabs: {
    home: "Home",
    analytics: "Analytics",
    budgets: "Budgets",
    settings: "Settings",
  },
  dashboard: {
    greetings: {
      morning: "Good morning",
      afternoon: "Good afternoon",
      evening: "Good evening",
    },
    title: "Overview",
    netWorth: "Balance",
    savingsRate: "Savings Rate",
    savedPercentage: "You saved {percent}% of your earnings this month.",
    noSavings: "No positive savings registered this cycle.",
    financialInsights: "Financial Insights",
    recentActivity: "Recent Activity",
    seeAll: "See All",
    actions: {
      logExpense: "Log Expense",
      logIncome: "Log Income",
      history: "History",
      viewStats: "Analytics",
    },
    emptyState: {
      title: "No Transactions Yet",
      description:
        "Start managing your budgets effectively by adding your incomes or expenses.",
      action: "Log First Record",
    },
  },
  analytics: {
    title: "Analytics.",
    totalSpent: "Total Spent",
    monthlyFlow: "Monthly Flow",
    legend: {
      income: "Income",
      expense: "Expenses",
    },
    noHistory: "No historical cashflow records found",
    topCategories: "Top Categories",
    breakdownTitle: "Category Breakdown",
    emptyState: {
      title: "No Analytics Data",
      description:
        "Log expenses or incomes to generate cashflow distribution charts.",
    },
    noBreakdown: "No expense breakdown available",
    ofTotalExpenses: "of total expenses",
    insights: {
      savingsPositiveTitle: "Excellent Savings Habits",
      savingsPositiveDesc:
        "You saved {percent}% of your income this month. Keep it up!",
      savingsWarningTitle: "Tight Savings Buffer",
      savingsWarningDesc:
        "Your savings rate is at {percent}% this month. Consider checking your discretionary expenses.",
      savingsNegativeTitle: "Negative Cashflow",
      savingsNegativeDesc:
        "Warning: You spent more than you earned this month. Your net cashflow is negative.",
      topCatTitle: "High Spending in {category}",
      topCatDesc:
        "{category} represents {percent}% of your total expenses this month. Consider establishing a cap.",
      velocityUpTitle: "Speeding Up Expenses",
      velocityUpDesc:
        "Your weekly spending increased by {percent}% compared to the previous week.",
      velocityDownTitle: "Savings Efficiency",
      velocityDownDesc:
        "Excellent! Your weekly spending decreased by {percent}% compared to the week before.",
      expensiveDayTitle: "Weekly Spending Peak",
      expensiveDayDesc:
        "{day} is your highest spending day of the week. Planning ahead might help reduce peaks.",
      largestPurchaseTitle: "Major Purchase Logged",
      largestPurchaseDesc:
        'Your largest expense this month was {amount} for "{title}".',
    },
  },
  budgets: {
    title: "Budgets.",
    newBudget: "New Budget",
    budgetHealth: "Budget Health",
    categoryBudgets: "Category Budgets",
    budgetInsights: "Budget Insights",
    limit: "Limit",
    overBy: "Over by:",
    remainingCap: "Remaining:",
    emptyState: {
      title: "No Active Budgets",
      description:
        "Set monthly caps on specific categories (like Food or Shopping) to keep your finances in check.",
      descriptionCycle:
        "You have not established any spending limits for {month} {year} yet.",
      action: "Create Spending Budget",
    },
    healthStatuses: {
      excellent: "Excellent",
      excellentDesc:
        "Your spending is extremely disciplined and well within limits.",
      healthy: "Healthy",
      healthyDesc: "Most of your categories are on track. Keep it up!",
      caution: "Caution Required",
      cautionDesc:
        "Multiple categories are nearing their limits. Review your targets.",
      critical: "Critical Overhead",
      criticalDesc:
        "Your limits have been exceeded. Tap mock seeding or adjust caps.",
    },
    statuses: {
      safe: "Safe",
      warning: "Warning",
      danger: "Danger",
      exceeded: "Exceeded",
    },
    insights: {
      exceededTitle: "{category} Exceeded",
      exceededDesc:
        "You have exceeded your {limit} budget by {over}. Consider pausing non-essential purchases.",
      dangerTitle: "{category} Budget Alert",
      dangerDesc:
        "Critical: You have used {percent}% of your {limit} budget. Only {remaining} remains.",
      warningTitle: "{category} Limit Nearing",
      warningDesc:
        "Caution: You have consumed {percent}% of your budget. You have {remaining} left.",
      projectionTitle: "{category} Pacing High",
      projectionDesc:
        "At your current rate, you will exceed this budget by approximately {over} by month-end.",
      safeTitle: "{category} Spending Stable",
      safeDesc:
        "{category} spending is well under control with {remaining} of your {limit} budget left.",
    },
  },
  settings: {
    title: "Settings.",
    preferences: "Preferences",
    profile: {
      name: "Offline Client",
      subtitle: "Local MVP Sandbox",
      badge: "Offline-First",
    },
    general: "General Configuration",
    currency: {
      title: "Active Currency",
      desc: "Primary pricing format",
    },
    language: {
      title: "Language",
      desc: "Select display language",
    },
    haptics: {
      title: "Haptic Feedback",
      desc: "Vibrations on taps & actions",
    },
    developer: "Developer Sandbox",
    seeding: {
      title: "Database Seeding",
      desc: "Quickly test charts, layouts, and limits by loading pre-populated mock records or wiping out local storage.",
      seedBtn: "Seed Mock Records",
      clearBtn: "Wipe Store",
    },
    version: "Vault Wallet • Version {version} (MVP)",
    footerNote: "Offline-First React Native Architecture",
  },
  modals: {
    transaction: {
      createTitle: "Log Transaction",
      editTitle: "Modify Transaction",
      amountLabel: "Amount",
      titleLabel: "Description",
      titlePlaceholder: "e.g. Whole Foods Groceries",
      categoryLabel: "Select Category",
      noteLabel: "Optional Note",
      notePlaceholder: "e.g. Weekly organic vegetables stock",
      dateLabel: "Transaction Date",
      paymentLabel: "Payment Method",
      methods: {
        cash: "Cash",
        card: "Card",
        bank_transfer: "Bank Transfer",
      },
      submitCreate: "Record Transaction",
      submitEdit: "Apply Changes",
    },
    budget: {
      createTitle: "Create Category Budget",
      editTitle: "Modify Spending Limit",
      amountLabel: "Budget Limit Amount",
      categoryLabel: "Category",
      submitCreate: "Establish Budget",
      submitEdit: "Update Limit",
      deleteConfirmTitle: "Delete Budget",
      deleteConfirmMsg: "Are you sure you want to delete this budget limit?",
      duplicateError:
        "A budget already exists for this category in the selected month.",
    },
  },
  categories: {
    "cat-food": "Food",
    "cat-transport": "Transport",
    "cat-shopping": "Shopping",
    "cat-bills": "Bills",
    "cat-entertainment": "Entertainment",
    "cat-health": "Health",
    "cat-education": "Education",
    "cat-salary": "Salary",
    "cat-investments": "Investments",
    "cat-freelance": "Freelance",
    "cat-gift": "Gifts / Other",
  },
  transactions: {
    title: "Transactions",
    searchPlaceholder: "Search note, payee, or category...",
    allCategories: "All Categories",
    deletedToast: "Deleted: {title}",
    undo: "Undo",
    thisWeek: "This Week",
    older: "Older",
    filters: {
      title: "Filter Transactions",
      flowType: "Flow Type",
      dateScope: "Date Scope",
      startDate: "Start Date",
      endDate: "End Date",
      dateFormat: "Format YYYY-MM-DD",
      clearAll: "Clear All",
      apply: "Apply Filters",
      types: {
        all: "All",
        expense: "Expenses",
        income: "Income",
      },
    },
    emptyState: {
      title: "No Matching Transactions",
      description:
        "Adjust your search keywords or reset active filters to view records.",
      action: "Reset Search Filters",
    },
  },
};
