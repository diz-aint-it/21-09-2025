package com.horizonenergy.backend.controller;

import com.horizonenergy.backend.model.*;
import com.horizonenergy.backend.dto.PartnerOfferResponse;
import com.horizonenergy.backend.service.PartnerOfferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/partner-offers")
@CrossOrigin(origins = "*")
public class PartnerOfferController {

    @Autowired
    private PartnerOfferService partnerOfferService;
    
    // Utility method to convert PartnerOffer to PartnerOfferResponse (avoids circular references)
    private PartnerOfferResponse convertToResponse(PartnerOffer offer) {
        PartnerOfferResponse response = new PartnerOfferResponse();
        response.setId(offer.getId());
        response.setTitle(offer.getTitle());
        response.setDescription(offer.getDescription());
        response.setShortDescription(offer.getShortDescription());
        response.setOfferType(offer.getOfferType());
        response.setCategory(offer.getCategory());
        response.setPrice(offer.getPrice());
        response.setPriceType(offer.getPriceType());
        response.setServiceArea(offer.getServiceArea());
        response.setAvailability(offer.getAvailability());
        response.setDeliveryTime(offer.getDeliveryTime());
        response.setWarrantyPeriod(offer.getWarrantyPeriod());
        response.setIsActive(offer.getIsActive());
        response.setStatus(offer.getStatus());
        response.setAdminNotes(offer.getAdminNotes());
        response.setRejectionReason(offer.getRejectionReason());
        response.setViewCount(offer.getViewCount());
        response.setInquiryCount(offer.getInquiryCount());
        response.setCreatedAt(offer.getCreatedAt());
        response.setUpdatedAt(offer.getUpdatedAt());
        response.setApprovedAt(offer.getApprovedAt());
        
        // Partner info (simplified)
        if (offer.getPartner() != null) {
            response.setPartnerId(offer.getPartner().getId());
            response.setPartnerCompanyName(offer.getPartner().getCompanyName());
            response.setPartnerEmail(offer.getPartner().getEmail());
        }
        
        // Approved by info (simplified)
        if (offer.getApprovedBy() != null) {
            response.setApprovedById(offer.getApprovedBy().getId());
            response.setApprovedByName(offer.getApprovedBy().getFirstName() + " " + offer.getApprovedBy().getLastName());
        }
        
        return response;
    }

    // Public marketplace endpoints
    @GetMapping("/marketplace")
    public ResponseEntity<Page<PartnerOffer>> getMarketplaceOffers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);
            
            Page<PartnerOffer> offers = partnerOfferService.getApprovedOffers(pageable);
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<Page<PartnerOffer>> searchOffers(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.searchOffers(query, pageable);
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<Page<PartnerOffer>> getOffersByCategory(
            @PathVariable String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            OfferCategory offerCategory = OfferCategory.valueOf(category.toUpperCase());
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByCategory(offerCategory, pageable);
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<Page<PartnerOffer>> getOffersByType(
            @PathVariable String type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            OfferType offerType = OfferType.valueOf(type.toUpperCase());
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByType(offerType, pageable);
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/area/{area}")
    public ResponseEntity<Page<PartnerOffer>> getOffersByServiceArea(
            @PathVariable String area,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByServiceArea(area, pageable);
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/price-range")
    public ResponseEntity<Page<PartnerOffer>> getOffersByPriceRange(
            @RequestParam Double minPrice,
            @RequestParam Double maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByPriceRange(minPrice, maxPrice, pageable);
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<PartnerOffer> getOfferById(@PathVariable Long id) {
        try {
            // Increment view count
            partnerOfferService.incrementViewCount(id);
            
            return partnerOfferService.getOfferById(id)
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Partner endpoints
    @PostMapping
    public ResponseEntity<?> createOffer(@RequestBody PartnerOffer offer) {
        try {
            PartnerOffer createdOffer = partnerOfferService.createOffer(offer);
            PartnerOfferResponse offerResponse = convertToResponse(createdOffer);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer created successfully");
            response.put("offer", offerResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateOffer(@PathVariable Long id, @RequestBody PartnerOffer offerDetails) {
        try {
            PartnerOffer updatedOffer = partnerOfferService.updateOffer(id, offerDetails);
            PartnerOfferResponse offerResponse = convertToResponse(updatedOffer);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer updated successfully");
            response.put("offer", offerResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<Page<PartnerOffer>> getOffersByPartner(
            @PathVariable Long partnerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers = partnerOfferService.getOffersByPartner(partnerId, pageable);
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOffer(@PathVariable Long id) {
        try {
            partnerOfferService.deleteOffer(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Offer deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Admin endpoints
    @GetMapping("/admin/all")
    public ResponseEntity<Page<PartnerOffer>> getAllOffers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        try {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            Page<PartnerOffer> offers;
            
            if (status != null) {
                OfferStatus offerStatus = OfferStatus.valueOf(status.toUpperCase());
                offers = partnerOfferService.getOffersByStatus(offerStatus, pageable);
            } else {
                offers = partnerOfferService.getOffersByStatus(OfferStatus.PENDING, pageable);
            }
            
            return ResponseEntity.ok(offers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/admin/{id}/approve")
    public ResponseEntity<?> approveOffer(@PathVariable Long id, @RequestBody Map<String, Long> request) {
        try {
            Long approvedById = request.get("approvedBy");
            PartnerOffer approvedOffer = partnerOfferService.approveOffer(id, approvedById);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer approved successfully");
            response.put("offer", approvedOffer);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to approve offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/admin/{id}/reject")
    public ResponseEntity<?> rejectOffer(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String rejectionReason = request.get("rejectionReason");
            Long reviewedById = Long.parseLong(request.get("reviewedBy"));
            
            PartnerOffer rejectedOffer = partnerOfferService.rejectOffer(id, rejectionReason, reviewedById);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer rejected successfully");
            response.put("offer", rejectedOffer);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to reject offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PutMapping("/admin/{id}/suspend")
    public ResponseEntity<?> suspendOffer(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String reason = request.get("reason");
            PartnerOffer suspendedOffer = partnerOfferService.suspendOffer(id, reason);
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Offer suspended successfully");
            response.put("offer", suspendedOffer);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to suspend offer: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Statistics endpoints
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getOfferStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalOffers", partnerOfferService.getTotalOffersCount());
            stats.put("pendingOffers", partnerOfferService.getOffersCountByStatus(OfferStatus.PENDING));
            stats.put("approvedOffers", partnerOfferService.getOffersCountByStatus(OfferStatus.APPROVED));
            stats.put("rejectedOffers", partnerOfferService.getOffersCountByStatus(OfferStatus.REJECTED));
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
