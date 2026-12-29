package com.fitslot.dto;

import java.util.List;

public class MonthlyReportResponse {
  private final String month;
  private final List<MonthlyReportCategoryItem> categories;
  private final int totalCheckedIn;
  private final int totalCancelled;
  private final int totalRevenue;

  public MonthlyReportResponse(
      String month,
      List<MonthlyReportCategoryItem> categories,
      int totalCheckedIn,
      int totalCancelled,
      int totalRevenue) {
    this.month = month;
    this.categories = categories;
    this.totalCheckedIn = totalCheckedIn;
    this.totalCancelled = totalCancelled;
    this.totalRevenue = totalRevenue;
  }

  public String getMonth() { return month; }
  public List<MonthlyReportCategoryItem> getCategories() { return categories; }
  public int getTotalCheckedIn() { return totalCheckedIn; }
  public int getTotalCancelled() { return totalCancelled; }
  public int getTotalRevenue() { return totalRevenue; }
}
