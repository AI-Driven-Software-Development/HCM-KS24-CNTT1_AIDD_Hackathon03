package com.fitslot;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fitslot.service.BookingService;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

class BookingServiceLogicTest {

  @Test
  void roundPercentToThousand_usesHalfUp() {
    assertEquals(19000, BookingService.roundPercentToThousand(185000, 10));
    assertEquals(37000, BookingService.roundPercentToThousand(185000, 20));
    assertEquals(56000, BookingService.roundPercentToThousand(185000, 30));
    assertEquals(18000, BookingService.roundPercentToThousand(175000, 10));
    assertEquals(53000, BookingService.roundPercentToThousand(175000, 30));
    assertEquals(66000, BookingService.roundPercentToThousand(220000, 30));
  }

  @Test
  void reschedulePercent_matchesTierBoundaries() {
    assertEquals(10, BookingService.reschedulePercent(LocalTime.of(7, 0)));
    assertEquals(10, BookingService.reschedulePercent(LocalTime.of(11, 30)));
    assertEquals(20, BookingService.reschedulePercent(LocalTime.of(12, 0)));
    assertEquals(20, BookingService.reschedulePercent(LocalTime.of(16, 30)));
    assertEquals(30, BookingService.reschedulePercent(LocalTime.of(17, 0)));
    assertEquals(30, BookingService.reschedulePercent(LocalTime.of(20, 0)));
  }

  @Test
  void timesOverlap_treatsAdjacentSessionsAsNonOverlapping() {
    assertFalse(BookingService.timesOverlap(
        LocalTime.of(9, 0), LocalTime.of(10, 30),
        LocalTime.of(10, 30), LocalTime.of(12, 0)));
    assertTrue(BookingService.timesOverlap(
        LocalTime.of(9, 0), LocalTime.of(10, 30),
        LocalTime.of(10, 0), LocalTime.of(11, 30)));
  }
}
