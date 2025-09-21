package com.horizonenergy.backend.model;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PartnerOrderRepository extends JpaRepository<PartnerOrder, Long> {
    
    // Find orders by partner
    Page<PartnerOrder> findByPartnerId(Long partnerId, Pageable pageable);
    List<PartnerOrder> findByPartnerId(Long partnerId);
    
    // Find orders by client
    Page<PartnerOrder> findByClientId(Long clientId, Pageable pageable);
    List<PartnerOrder> findByClientId(Long clientId);
    
    // Find orders by status
    Page<PartnerOrder> findByStatus(PartnerOrderStatus status, Pageable pageable);
    List<PartnerOrder> findByStatus(PartnerOrderStatus status);
    
    // Find orders by partner and status
    List<PartnerOrder> findByPartnerIdAndStatus(Long partnerId, PartnerOrderStatus status);
    
    // Find orders by date range
    List<PartnerOrder> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    // Find orders by partner and date range
    List<PartnerOrder> findByPartnerIdAndCreatedAtBetween(Long partnerId, LocalDateTime startDate, LocalDateTime endDate);
    
    // Calculate total revenue for partner
    @Query("SELECT COALESCE(SUM(o.amount), 0) FROM PartnerOrder o WHERE o.partner.id = :partnerId AND o.status IN ('CONFIRMED', 'IN_PROGRESS', 'COMPLETED')")
    BigDecimal calculateTotalRevenueByPartnerId(@Param("partnerId") Long partnerId);
    
    // Calculate total commission for platform
    @Query("SELECT COALESCE(SUM(o.commission), 0) FROM PartnerOrder o WHERE o.status IN ('CONFIRMED', 'IN_PROGRESS', 'COMPLETED')")
    BigDecimal calculateTotalCommission();
    
    // Count orders by status
    long countByStatus(PartnerOrderStatus status);
    long countByPartnerIdAndStatus(Long partnerId, PartnerOrderStatus status);
    
    // Find recent orders
    Page<PartnerOrder> findByOrderByCreatedAtDesc(Pageable pageable);
    Page<PartnerOrder> findByPartnerIdOrderByCreatedAtDesc(Long partnerId, Pageable pageable);
}
