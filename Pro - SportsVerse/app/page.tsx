import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Zap,
  Activity,
  Radio,
  ShoppingBag,
  Users,
  BarChart3,
  Cpu,
  Wifi,
  Shield,
  TrendingUp,
  Globe,
  Award
} from 'lucide-react'

const features = [
  {
    icon: Cpu,
    title: "SmartSticker™ Technology",
    description: "Next-generation IoT sensors with 7-day battery life and real-time telemetry",
    color: "text-sports-blue"
  },
  {
    icon: Activity,
    title: "AI Performance Analysis",
    description: "Advanced machine learning algorithms for personalized coaching insights",
    color: "text-sports-green"
  },
  {
    icon: Radio,
    title: "Live Broadcast Integration",
    description: "Real-time telemetry overlay for enhanced viewer experience",
    color: "text-sports-orange"
  },
  {
    icon: Shield,
    title: "Blockchain Verification",
    description: "Immutable performance records with decentralized consensus",
    color: "text-sports-purple"
  },
  {
    icon: Users,
    title: "DAO Governance",
    description: "Community-driven platform evolution and feature development",
    color: "text-blue-500"
  },
  {
    icon: Globe,
    title: "Global Network",
    description: "Connect with athletes, clubs, and fans worldwide",
    color: "text-green-500"
  }
]

const stats = [
  { label: "Active Athletes", value: "2,847", icon: Users },
  { label: "Live Sessions", value: "156", icon: Radio },
  { label: "XP Generated", value: "4.2M", icon: Award },
  { label: "Sensors Deployed", value: "8,932", icon: Cpu }
]

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8 space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-8 py-16">
        <div className="space-y-4">
          <Badge variant="live" className="px-4 py-2 text-sm font-semibold">
            🚀 Version 3.5 Now Live
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-sports-blue via-sports-green to-sports-orange bg-clip-text text-transparent">
            SportsVerse PRO™
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            The future of sports performance tracking. Powered by{' '}
            <span className="text-sports-green font-semibold">SmartSticker™ IoT sensors</span>,{' '}
            <span className="text-sports-blue font-semibold">AI analytics</span>, and{' '}
            <span className="text-sports-orange font-semibold">real-time broadcasting</span>.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/dashboard">
            <Button size="lg" variant="sports" className="px-8 py-4 text-lg font-semibold">
              <BarChart3 className="w-5 h-5 mr-2" />
              View Dashboard
            </Button>
          </Link>
          <Link href="/broadcast">
            <Button size="lg" variant="outline" className="px-8 py-4 text-lg border-white/30 text-white hover:bg-white/10">
              <Radio className="w-5 h-5 mr-2" />
              Watch Live
            </Button>
          </Link>
        </div>
      </section>

      {/* Live Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="glass-card text-center hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-center mb-2">
                <stat.icon className="w-8 h-8 text-sports-blue" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-sm text-gray-400">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Features Grid */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-bold text-white">Platform Features</h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Comprehensive sports technology ecosystem designed for professional athletes, coaches, and organizations.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="glass-card hover:shadow-xl transition-all duration-300 group">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg bg-white/10 group-hover:bg-white/20 transition-colors`}>
                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-white text-lg">{feature.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-300 text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Platform Navigation */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-bold text-white">Explore the Platform</h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Access all SportsVerse PRO™ features from a unified interface.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/dashboard">
            <Card className="glass-card hover:shadow-xl transition-all duration-300 group cursor-pointer">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <BarChart3 className="w-8 h-8 text-sports-blue group-hover:scale-110 transition-transform" />
                  <div>
                    <CardTitle className="text-white">Performance Dashboard</CardTitle>
                    <CardDescription className="text-gray-400">Real-time analytics and insights</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
          
          <Link href="/broadcast">
            <Card className="glass-card hover:shadow-xl transition-all duration-300 group cursor-pointer">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Radio className="w-8 h-8 text-sports-orange group-hover:scale-110 transition-transform" />
                  <div>
                    <CardTitle className="text-white">Live Broadcast</CardTitle>
                    <CardDescription className="text-gray-400">Stream with telemetry overlay</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
          
          <Link href="/shop">
            <Card className="glass-card hover:shadow-xl transition-all duration-300 group cursor-pointer">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <ShoppingBag className="w-8 h-8 text-sports-green group-hover:scale-110 transition-transform" />
                  <div>
                    <CardTitle className="text-white">SmartSticker™ Shop</CardTitle>
                    <CardDescription className="text-gray-400">Get your performance sensors</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
          
          <Link href="/dao">
            <Card className="glass-card hover:shadow-xl transition-all duration-300 group cursor-pointer">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Users className="w-8 h-8 text-purple-400 group-hover:scale-110 transition-transform" />
                  <div>
                    <CardTitle className="text-white">DAO Governance</CardTitle>
                    <CardDescription className="text-gray-400">Community decision making</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
          
          <Link href="/admin">
            <Card className="glass-card hover:shadow-xl transition-all duration-300 group cursor-pointer">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Shield className="w-8 h-8 text-yellow-400 group-hover:scale-110 transition-transform" />
                  <div>
                    <CardTitle className="text-white">Admin Panel</CardTitle>
                    <CardDescription className="text-gray-400">System management</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
          
          <Card className="glass-card hover:shadow-xl transition-all duration-300 group">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-8 h-8 text-sports-blue group-hover:scale-110 transition-transform" />
                <div>
                  <CardTitle className="text-white">Coming Soon</CardTitle>
                  <CardDescription className="text-gray-400">More features in development</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center space-y-8 py-16">
        <div className="space-y-4">
          <h2 className="text-4xl font-bold text-white">Ready to Transform Your Performance?</h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
            Join thousands of athletes already using SportsVerse PRO™ to enhance their training and performance.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/shop">
            <Button size="lg" variant="sports" className="px-8 py-4 text-lg font-semibold">
              <ShoppingBag className="w-5 h-5 mr-2" />
              Get SmartSticker™
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="lg" variant="outline" className="px-8 py-4 text-lg border-white/30 text-white hover:bg-white/10">
              <BarChart3 className="w-5 h-5 mr-2" />
              Try Demo
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}