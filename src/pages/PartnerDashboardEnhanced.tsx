import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/context/AuthContext';
import { apiService, Partner } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  MessageSquare, 
  ShoppingCart, 
  DollarSign,
  TrendingUp,
  Users,
  Star,
  Clock,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  Upload,
  Settings,
  BarChart3,
  FileText,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import { 
  LineChart, 
  BarChart, 
  PieChart, 
  MetricCard, 
  ProgressChart 
} from '@/components/charts';
import { 
  ActivityFeed, 
  StatusOverview
} from '@/components/widgets';
import { 
  getPartnerMonthlyRevenue,
  getOrderVolumeTrends,
  getServiceCategoryBreakdown,
  calculateTrend,
  createChartDataset,
  CHART_COLORS
} from '@/utils/chartData';

interface PartnerOffer {
  id: number;
  title: string;
  description: string;
  shortDescription: string;
  offerType: string;
  category: string;
  price: number;
  priceType: string;
  status: string;
  viewCount: number;
  inquiryCount: number;
  createdAt: string;
  isActive: boolean;
}

interface ClientInquiry {
  id: number;
  subject: string;
  message: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  status: string;
  createdAt: string;
  isUrgent: boolean;
}

interface PartnerOrder {
  id: number;
  orderNumber: string;
  title: string;
  amount: number;
  status: string;
  clientName: string;
  createdAt: string;
  scheduledDate: string;
}

const PartnerDashboardEnhanced: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Dashboard stats
  const [stats, setStats] = useState({
    totalOffers: 0,
    activeOffers: 0,
    pendingOffers: 0,
    totalInquiries: 0,
    newInquiries: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    monthlyRevenue: 0
  });

  // Data arrays
  const [offers, setOffers] = useState<PartnerOffer[]>([]);
  const [inquiries, setInquiries] = useState<ClientInquiry[]>([]);
  const [orders, setOrders] = useState<PartnerOrder[]>([]);

  // Enhanced partner dashboard state
  const [dashboardData, setDashboardData] = useState({
    monthlyRevenue: 0,
    totalSales: 0,
    pendingOrders: 0,
    completedOrders: 0,
    averageRating: 0,
    totalViews: 0,
    totalInquiries: 0,
    conversionRate: 0
  });
  const [chartData, setChartData] = useState({
    monthlyRevenue: { labels: [], data: [] },
    orderVolume: { labels: [], data: [] },
    serviceBreakdown: { labels: [], data: [], colors: [] }
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [isChartsLoading, setIsChartsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    checkPartnerStatus();
  }, [user, navigate]);

  const checkPartnerStatus = async () => {
    try {
      const response = await apiService.checkPartnerStatus(user!.id!);
      if (!response.isPartner) {
        toast.error('Access denied. You must be an approved partner to access this portal.');
        navigate('/partner-program');
        return;
      }
      setPartner(response.partner);
      loadDashboardData();
    } catch (error) {
      console.error('Failed to check partner status:', error);
      toast.error('Failed to verify partner status');
      navigate('/partner-program');
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async () => {
    try {
      setIsChartsLoading(true);
      
      // Load offers
      const offersResponse = await apiService.request<{content: PartnerOffer[]}>(`/mock/partner-offers/partner/${user!.id}`);
      setOffers(offersResponse.content || []);
      
      // Load inquiries
      const inquiriesResponse = await apiService.request<{content: ClientInquiry[]}>(`/mock/client-inquiries/partner/${user!.id}`);
      setInquiries(inquiriesResponse.content || []);
      
      // Load orders
      const ordersResponse = await apiService.request<{content: PartnerOrder[]}>(`/mock/partner-orders/partner/${user!.id}`);
      setOrders(ordersResponse.content || []);
      
      // Calculate stats
      const offers = offersResponse.content || [];
      const inquiries = inquiriesResponse.content || [];
      const orders = ordersResponse.content || [];
      
      const activeOffers = offers.filter(offer => offer.status === 'APPROVED' && offer.isActive).length;
      const pendingOffers = offers.filter(offer => offer.status === 'PENDING').length;
      const newInquiries = inquiries.filter(inquiry => inquiry.status === 'NEW').length;
      const pendingOrders = orders.filter(order => order.status === 'PENDING').length;
      const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
      
      setStats({
        totalOffers: offers.length,
        activeOffers,
        pendingOffers,
        totalInquiries: inquiries.length,
        newInquiries,
        totalOrders: orders.length,
        pendingOrders,
        totalRevenue,
        monthlyRevenue: totalRevenue * 0.8 // Mock calculation
      });

      // Process enhanced dashboard data
      processEnhancedDashboardData(offers, inquiries, orders);
      processChartData(offers, orders);
      processRecentActivity(offers, inquiries, orders);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsChartsLoading(false);
    }
  };

  const processEnhancedDashboardData = (offers: PartnerOffer[], inquiries: ClientInquiry[], orders: PartnerOrder[]) => {
    const monthlyRevenue = orders
      .filter(order => {
        const orderDate = new Date(order.createdAt);
        const now = new Date();
        return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, order) => sum + order.amount, 0);

    const totalSales = orders.reduce((sum, order) => sum + order.amount, 0);
    const pendingOrders = orders.filter(order => order.status === 'PENDING').length;
    const completedOrders = orders.filter(order => order.status === 'COMPLETED').length;
    const totalViews = offers.reduce((sum, offer) => sum + offer.viewCount, 0);
    const totalInquiries = inquiries.length;
    const conversionRate = totalViews > 0 ? (totalInquiries / totalViews) * 100 : 0;

    setDashboardData({
      monthlyRevenue,
      totalSales,
      pendingOrders,
      completedOrders,
      averageRating: 4.5, // Mock data
      totalViews,
      totalInquiries,
      conversionRate
    });
  };

  const processChartData = (offers: PartnerOffer[], orders: PartnerOrder[]) => {
    const monthlyRevenue = getPartnerMonthlyRevenue(orders, user?.id);
    const orderVolume = getOrderVolumeTrends(orders);
    const serviceBreakdown = getServiceCategoryBreakdown(offers);

    setChartData({
      monthlyRevenue,
      orderVolume,
      serviceBreakdown
    });
  };

  const processRecentActivity = (offers: PartnerOffer[], inquiries: ClientInquiry[], orders: PartnerOrder[]) => {
    const activities = [
      ...offers.slice(0, 3).map(offer => ({
        id: `offer-${offer.id}`,
        type: 'application' as const,
        title: 'New Offer Created',
        description: `"${offer.title}" submitted for review`,
        timestamp: offer.createdAt,
        status: 'info' as const
      })),
      ...inquiries.slice(0, 3).map(inquiry => ({
        id: `inquiry-${inquiry.id}`,
        type: 'order' as const,
        title: 'New Inquiry Received',
        description: `Inquiry from ${inquiry.clientName}`,
        timestamp: inquiry.createdAt,
        status: 'success' as const
      })),
      ...orders.slice(0, 2).map(order => ({
        id: `order-${order.id}`,
        type: 'order' as const,
        title: 'Order Status Update',
        description: `Order #${order.orderNumber} is ${order.status}`,
        timestamp: order.createdAt,
        status: 'info' as const
      }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 8);

    setRecentActivity(activities);
  };

  const handleCreateOffer = () => {
    navigate('/partner/offers/create');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED':
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'NEW':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-horizop-navy via-horizop-navy to-horizop-gold flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-horizop-gold mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading partner dashboard...</p>
        </div>
      </div>
    );
  }

  if (!partner) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-horizop-navy via-horizop-navy to-horizop-gold flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-white/80 mb-4">You must be an approved partner to access this portal.</p>
          <Button onClick={() => navigate('/partner-program')} className="bg-horizop-gold text-horizop-navy hover:bg-horizop-gold/90">
            Apply to Become a Partner
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-horizop-navy to-horizop-gold text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Building2 className="h-12 w-12 text-horizop-gold" />
              <div>
                <h1 className="text-3xl font-bold">Partner Dashboard</h1>
                <p className="text-white/80">Welcome back, {partner.companyName}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-horizop-gold text-horizop-navy px-3 py-1">
                {partner.status}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="offers">Offers</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Enhanced Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Enhanced Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Monthly Revenue"
                value={`$${dashboardData.monthlyRevenue.toLocaleString()}`}
                change={calculateTrend(dashboardData.monthlyRevenue, stats.monthlyRevenue).value}
                changeType={calculateTrend(dashboardData.monthlyRevenue, stats.monthlyRevenue).type === 'up' ? 'positive' : 'negative'}
                icon={<DollarSign className="h-6 w-6" />}
                loading={isChartsLoading}
              />
              <MetricCard
                title="Total Sales"
                value={`$${dashboardData.totalSales.toLocaleString()}`}
                change={calculateTrend(dashboardData.totalSales, stats.totalRevenue).value}
                changeType={calculateTrend(dashboardData.totalSales, stats.totalRevenue).type === 'up' ? 'positive' : 'negative'}
                icon={<TrendingUp className="h-6 w-6" />}
                loading={isChartsLoading}
              />
              <MetricCard
                title="Pending Orders"
                value={dashboardData.pendingOrders}
                change={calculateTrend(dashboardData.pendingOrders, stats.pendingOrders).value}
                changeType={calculateTrend(dashboardData.pendingOrders, stats.pendingOrders).type === 'up' ? 'negative' : 'positive'}
                icon={<Clock className="h-6 w-6" />}
                loading={isChartsLoading}
              />
              <MetricCard
                title="Conversion Rate"
                value={`${dashboardData.conversionRate.toFixed(1)}%`}
                change={calculateTrend(dashboardData.conversionRate, 0).value}
                changeType={calculateTrend(dashboardData.conversionRate, 0).type === 'up' ? 'positive' : 'negative'}
                icon={<BarChart3 className="h-6 w-6" />}
                loading={isChartsLoading}
              />
            </div>


            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LineChart
                data={{
                  labels: chartData.monthlyRevenue.labels,
                  datasets: [createChartDataset('Monthly Revenue', chartData.monthlyRevenue.data, {
                    backgroundColor: CHART_COLORS.success,
                    borderColor: CHART_COLORS.success,
                    fill: true
                  })]
                }}
                title="Monthly Revenue Trend"
                subtitle="Last 6 months"
                loading={isChartsLoading}
              />
              <LineChart
                data={{
                  labels: chartData.orderVolume.labels,
                  datasets: [createChartDataset('Order Volume', chartData.orderVolume.data, {
                    backgroundColor: CHART_COLORS.primary,
                    borderColor: CHART_COLORS.primary,
                    fill: true
                  })]
                }}
                title="Order Volume Trends"
                subtitle="Last 30 days"
                loading={isChartsLoading}
              />
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PieChart
                data={{
                  labels: chartData.serviceBreakdown.labels,
                  datasets: [{
                    label: 'Services',
                    data: chartData.serviceBreakdown.data,
                    backgroundColor: chartData.serviceBreakdown.colors,
                    borderColor: chartData.serviceBreakdown.colors,
                    borderWidth: 2
                  }]
                }}
                title="Service Category Breakdown"
                subtitle="Current distribution"
                loading={isChartsLoading}
                donut={true}
              />
              <StatusOverview
                items={[
                  {
                    label: 'Active Offers',
                    value: stats.activeOffers,
                    total: stats.totalOffers,
                    status: 'success',
                    description: 'Approved'
                  },
                  {
                    label: 'Pending Offers',
                    value: stats.pendingOffers,
                    total: stats.totalOffers,
                    status: 'warning',
                    description: 'Under review'
                  },
                  {
                    label: 'Completed Orders',
                    value: dashboardData.completedOrders,
                    total: stats.totalOrders,
                    status: 'success',
                    description: 'This month'
                  }
                ]}
                title="Performance Overview"
                loading={isChartsLoading}
              />
            </div>

            {/* Activity Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ActivityFeed
                  activities={recentActivity}
                  loading={isChartsLoading}
                  maxItems={6}
                />
              </div>
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold text-horizop-navy">
                      Performance Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Average Rating</span>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="font-semibold">{dashboardData.averageRating}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total Views</span>
                        <Badge className="bg-blue-100 text-blue-800">{dashboardData.totalViews}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total Inquiries</span>
                        <Badge className="bg-green-100 text-green-800">{dashboardData.totalInquiries}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Other tabs remain the same */}
          <TabsContent value="offers" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-horizop-navy">My Offers</h2>
              <Button onClick={handleCreateOffer}>
                <Plus className="h-4 w-4 mr-2" />
                Create New Offer
              </Button>
            </div>
            {/* Offers content */}
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <h2 className="text-2xl font-bold text-horizop-navy">My Orders</h2>
            {/* Orders content */}
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <h2 className="text-2xl font-bold text-horizop-navy">Profile Settings</h2>
            {/* Profile content */}
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
};

export default PartnerDashboardEnhanced;
