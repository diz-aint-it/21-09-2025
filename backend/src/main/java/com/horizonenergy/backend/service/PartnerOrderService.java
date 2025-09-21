package com.horizonenergy.backend.service;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.model.PartnerOrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class PartnerOrderService {
    
    @Autowired
    private PartnerOrderRepository partnerOrderRepository;
    
    @Autowired
    private PartnerService partnerService;
    
    @Autowired
    private UserService userService;
    
    // Create a new order
    public PartnerOrder createOrder(PartnerOrder order) {
        order.setCreatedAt(LocalDateTime.now());
        order.setOrderNumber(generateOrderNumber());
        order.setStatus(PartnerOrderStatus.PENDING);
        
        // Calculate commission (example: 5% of order amount)
        if (order.getAmount() != null) {
            BigDecimal commission = order.getAmount().multiply(new BigDecimal("0.05"));
            order.setCommission(commission);
        }
        
        return partnerOrderRepository.save(order);
    }
    
    // Update order
    public PartnerOrder updateOrder(Long id, PartnerOrder orderDetails) {
        PartnerOrder order = partnerOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        
        // Update fields
        if (orderDetails.getTitle() != null) {
            order.setTitle(orderDetails.getTitle());
        }
        if (orderDetails.getDescription() != null) {
            order.setDescription(orderDetails.getDescription());
        }
        if (orderDetails.getAmount() != null) {
            order.setAmount(orderDetails.getAmount());
            // Recalculate commission
            BigDecimal commission = orderDetails.getAmount().multiply(new BigDecimal("0.05"));
            order.setCommission(commission);
        }
        if (orderDetails.getProjectAddress() != null) {
            order.setProjectAddress(orderDetails.getProjectAddress());
        }
        if (orderDetails.getProjectDetails() != null) {
            order.setProjectDetails(orderDetails.getProjectDetails());
        }
        if (orderDetails.getScheduledDate() != null) {
            order.setScheduledDate(orderDetails.getScheduledDate());
        }
        if (orderDetails.getClientNotes() != null) {
            order.setClientNotes(orderDetails.getClientNotes());
        }
        if (orderDetails.getPartnerNotes() != null) {
            order.setPartnerNotes(orderDetails.getPartnerNotes());
        }
        
        order.setUpdatedAt(LocalDateTime.now());
        return partnerOrderRepository.save(order);
    }
    
    // Update order status
    public PartnerOrder updateOrderStatus(Long id, PartnerOrderStatus status) {
        PartnerOrder order = partnerOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        
        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());
        
        // Set completion date if status is COMPLETED
        if (status == PartnerOrderStatus.COMPLETED) {
            order.setCompletionDate(LocalDateTime.now());
        }
        
        return partnerOrderRepository.save(order);
    }
    
    // Get order by ID
    public Optional<PartnerOrder> getOrderById(Long id) {
        return partnerOrderRepository.findById(id);
    }
    
    // Get orders by partner
    public Page<PartnerOrder> getOrdersByPartner(Long partnerId, Pageable pageable) {
        return partnerOrderRepository.findByPartnerId(partnerId, pageable);
    }
    
    // Get orders by client
    public Page<PartnerOrder> getOrdersByClient(Long clientId, Pageable pageable) {
        return partnerOrderRepository.findByClientId(clientId, pageable);
    }
    
    // Get orders by status
    public Page<PartnerOrder> getOrdersByStatus(PartnerOrderStatus status, Pageable pageable) {
        return partnerOrderRepository.findByStatus(status, pageable);
    }
    
    // Get orders by partner and status
    public List<PartnerOrder> getOrdersByPartnerAndStatus(Long partnerId, PartnerOrderStatus status) {
        return partnerOrderRepository.findByPartnerIdAndStatus(partnerId, status);
    }
    
    // Get orders by date range
    public List<PartnerOrder> getOrdersByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return partnerOrderRepository.findByCreatedAtBetween(startDate, endDate);
    }
    
    // Get orders by partner and date range
    public List<PartnerOrder> getOrdersByPartnerAndDateRange(Long partnerId, LocalDateTime startDate, LocalDateTime endDate) {
        return partnerOrderRepository.findByPartnerIdAndCreatedAtBetween(partnerId, startDate, endDate);
    }
    
    // Get recent orders
    public Page<PartnerOrder> getRecentOrders(Pageable pageable) {
        return partnerOrderRepository.findByOrderByCreatedAtDesc(pageable);
    }
    
    // Get recent orders by partner
    public Page<PartnerOrder> getRecentOrdersByPartner(Long partnerId, Pageable pageable) {
        return partnerOrderRepository.findByPartnerIdOrderByCreatedAtDesc(partnerId, pageable);
    }
    
    // Calculate total revenue for partner
    public BigDecimal calculateTotalRevenueByPartner(Long partnerId) {
        return partnerOrderRepository.calculateTotalRevenueByPartnerId(partnerId);
    }
    
    // Calculate total platform commission
    public BigDecimal calculateTotalCommission() {
        return partnerOrderRepository.calculateTotalCommission();
    }
    
    // Delete order
    public void deleteOrder(Long id) {
        partnerOrderRepository.deleteById(id);
    }
    
    // Get statistics
    public long getTotalOrdersCount() {
        return partnerOrderRepository.count();
    }
    
    public long getOrdersCountByStatus(PartnerOrderStatus status) {
        return partnerOrderRepository.countByStatus(status);
    }
    
    public long getOrdersCountByPartner(Long partnerId, PartnerOrderStatus status) {
        return partnerOrderRepository.countByPartnerIdAndStatus(partnerId, status);
    }
    
    // Generate unique order number
    private String generateOrderNumber() {
        return "PO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
