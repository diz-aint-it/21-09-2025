import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Building2, 
  DollarSign, 
  MapPin, 
  Clock, 
  Shield, 
  Star,
  Phone,
  Mail,
  MessageSquare,
  Eye,
  Calendar,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { apiService, PartnerOffer } from '@/services/api';
import { toast } from 'sonner';
import Footer from '@/components/layout/Footer';

const PartnerOfferDetail: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [offer, setOffer] = useState<PartnerOffer | null>(null);
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      loadOffer();
    }
  }, [id]);

  const loadOffer = async () => {
    try {
      setLoading(true);
      const response = await apiService.getOfferById(parseInt(id!));
      setOffer(response);
    } catch (error) {
      console.error('Failed to load offer:', error);
      toast.error('Failed to load offer details');
      navigate('/partner-marketplace');
    } finally {
      setLoading(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSubmitting(true);
      
      const inquiryData = {
        offerId: offer!.id,
        subject: `Inquiry about ${offer!.title}`,
        message: contactForm.message,
        clientName: contactForm.name,
        clientEmail: contactForm.email,
        clientPhone: contactForm.phone,
        projectAddress: '',
        projectDetails: '',
        budgetRange: '',
        timeline: '',
        isUrgent: false
      };

      await apiService.createClientInquiry(inquiryData);
      
      toast.success('Your inquiry has been sent successfully!');
      setContactForm({ name: '', email: '', phone: '', message: '' });
      
    } catch (error) {
      console.error('Failed to send inquiry:', error);
      toast.error('Failed to send inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatPrice = (price: number, priceType: string) => {
    if (priceType === 'FREE') return 'Free';
    if (priceType === 'QUOTE_ONLY') return 'Quote Required';
    if (priceType === 'HOURLY') return `$${price}/hour`;
    if (priceType === 'PER_SQUARE_FOOT') return `$${price}/sq ft`;
    if (priceType === 'PER_UNIT') return `$${price}/unit`;
    return `$${price}`;
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'PENDING': 'bg-yellow-100 text-yellow-800',
      'APPROVED': 'bg-green-100 text-green-800',
      'REJECTED': 'bg-red-100 text-red-800',
      'SUSPENDED': 'bg-orange-100 text-orange-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'CHARGING_STATIONS': 'bg-blue-100 text-blue-800',
      'INSTALLATION': 'bg-green-100 text-green-800',
      'MAINTENANCE': 'bg-yellow-100 text-yellow-800',
      'CONSULTING': 'bg-purple-100 text-purple-800',
      'FINANCING': 'bg-orange-100 text-orange-800',
      'TRAINING': 'bg-pink-100 text-pink-800',
      'SOFTWARE': 'bg-indigo-100 text-indigo-800',
      'HARDWARE': 'bg-gray-100 text-gray-800',
      'ACCESSORIES': 'bg-cyan-100 text-cyan-800',
      'CUSTOM_SOLUTIONS': 'bg-rose-100 text-rose-800'
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-horizop-gold mx-auto mb-4"></div>
          <p className="text-horizop-navy">Loading offer details...</p>
        </div>
      </div>
    );
  }

  if (!offer) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-horizop-navy mb-2">Offer Not Found</h2>
          <p className="text-gray-600 mb-4">The offer you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/partner-marketplace')}>
            Back to Marketplace
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-horizop-ivory to-horizop-gold/10">
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              onClick={() => navigate('/partner-marketplace')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Marketplace
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Offer Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={getCategoryColor(offer.category)}>
                        {offer.category.replace('_', ' ')}
                      </Badge>
                      <Badge className={getStatusColor(offer.status)}>
                        {offer.status}
                      </Badge>
                    </div>
                    <CardTitle className="text-3xl mb-2">{offer.title}</CardTitle>
                    <p className="text-horizop-navy/70 text-lg">
                      {offer.shortDescription || offer.description.substring(0, 200) + '...'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-horizop-navy mb-2">
                      {offer.price ? formatPrice(offer.price, offer.priceType || 'FIXED') : 'Contact for Price'}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Eye className="h-4 w-4 mr-1" />
                      {offer.viewCount} views
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  <h3 className="text-xl font-semibold mb-3">Description</h3>
                  <p className="text-gray-700 leading-relaxed">
                    {offer.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Offer Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Offer Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Offer Type</p>
                      <p className="font-medium">{offer.offerType.replace('_', ' ')}</p>
                    </div>
                  </div>
                  
                  {offer.deliveryTime && (
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Delivery Time</p>
                        <p className="font-medium">{offer.deliveryTime}</p>
                      </div>
                    </div>
                  )}
                  
                  {offer.warrantyPeriod && (
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Warranty</p>
                        <p className="font-medium">{offer.warrantyPeriod} months</p>
                      </div>
                    </div>
                  )}
                  
                  {offer.serviceArea && (
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Service Areas</p>
                        <p className="font-medium">
                          {JSON.parse(offer.serviceArea || '[]').join(', ')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Partner Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Partner Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">{offer.partner?.companyName}</h3>
                    <p className="text-gray-600 mb-3">{offer.partner?.businessType}</p>
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="font-medium">{offer.partner?.rating || 0}</span>
                      <span className="text-sm text-gray-500">({offer.partner?.reviewCount || 0} reviews)</span>
                    </div>
                    <p className="text-gray-700">{offer.partner?.businessDescription}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Contact Partner
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-horizop-gold"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-horizop-gold"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-horizop-gold"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Message *
                    </label>
                    <textarea
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-horizop-gold"
                      placeholder="Tell the partner about your project requirements..."
                      required
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-horizop-gold text-horizop-navy hover:bg-horizop-navy hover:text-horizop-gold"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Send Inquiry
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.open(`mailto:${offer.partner?.email}?subject=Inquiry about ${offer.title}`)}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Email Partner
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.open(`tel:${offer.partner?.phoneNumber}`)}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call Partner
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Offer Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Offer Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Views</span>
                    <span className="font-medium">{offer.viewCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Inquiries</span>
                    <span className="font-medium">{offer.inquiryCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Created</span>
                    <span className="font-medium">
                      {new Date(offer.createdAt!).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PartnerOfferDetail;
