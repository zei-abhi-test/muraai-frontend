import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, AlertTriangle, CheckCircle, Clock, RefreshCw, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Progress } from '@/components/ui/progress.jsx'

const Dashboard = ({ contracts, loading, onRefresh }) => {
  const [dashboardData, setDashboardData] = useState({
    upcoming_renewals: [],
    overdue_contracts: [],
    total_contracts: 0,
    upcoming_count: 0,
    overdue_count: 0
  })

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/contracts/dashboard?user_id=1')
        if (response.ok) {
          const data = await response.json()
          setDashboardData(data)
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
        // Fallback to calculate from contracts prop
        calculateDashboardData()
      }
    }

    const calculateDashboardData = () => {
      const today = new Date()
      const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
      
      const upcoming = contracts.filter(contract => {
        const renewalDate = new Date(contract.renewal_date)
        return renewalDate >= today && renewalDate <= thirtyDaysFromNow
      })
      
      const overdue = contracts.filter(contract => {
        const renewalDate = new Date(contract.renewal_date)
        return renewalDate < today
      })

      setDashboardData({
        upcoming_renewals: upcoming,
        overdue_contracts: overdue,
        total_contracts: contracts.length,
        upcoming_count: upcoming.length,
        overdue_count: overdue.length
      })
    }

    if (contracts.length > 0) {
      fetchDashboardData()
    }
  }, [contracts])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getDaysUntilRenewal = (dateString) => {
    const renewalDate = new Date(dateString)
    const today = new Date()
    const diffTime = renewalDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getUrgencyColor = (days) => {
    if (days < 0) return 'destructive'
    if (days <= 7) return 'destructive'
    if (days <= 14) return 'warning'
    return 'default'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Contracts</CardTitle>
            <CheckCircle className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.total_contracts}</div>
            <p className="text-xs text-blue-100">Active contracts</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Renewals</CardTitle>
            <Clock className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.upcoming_count}</div>
            <p className="text-xs text-orange-100">Next 30 days</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-500 to-red-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.overdue_count}</div>
            <p className="text-xs text-red-100">Needs attention</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <Calendar className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboardData.total_contracts > 0 
                ? Math.round(((dashboardData.total_contracts - dashboardData.overdue_count) / dashboardData.total_contracts) * 100)
                : 100}%
            </div>
            <p className="text-xs text-green-100">On track</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Quick Actions
            <Button onClick={onRefresh} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Link to="/contracts/new">
              <Button className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Add New Contract</span>
              </Button>
            </Link>
            <Link to="/contracts">
              <Button variant="outline" className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>View All Contracts</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Renewals */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Renewals</CardTitle>
          <CardDescription>Contracts requiring attention in the next 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {dashboardData.upcoming_renewals.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No upcoming renewals in the next 30 days</p>
            </div>
          ) : (
            <div className="space-y-4">
              {dashboardData.upcoming_renewals.slice(0, 5).map((contract) => {
                const daysUntil = getDaysUntilRenewal(contract.renewal_date)
                return (
                  <motion.div
                    key={contract.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {contract.contract_name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {contract.company_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Renewal: {formatDate(contract.renewal_date)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getUrgencyColor(daysUntil)}>
                        {daysUntil < 0 ? `${Math.abs(daysUntil)} days overdue` : `${daysUntil} days`}
                      </Badge>
                      <Link to={`/contracts/edit/${contract.id}`}>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                )
              })}
              {dashboardData.upcoming_renewals.length > 5 && (
                <div className="text-center pt-4">
                  <Link to="/contracts">
                    <Button variant="outline">
                      View All {dashboardData.upcoming_renewals.length} Upcoming Renewals
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Overdue Contracts */}
      {dashboardData.overdue_count > 0 && (
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="text-red-600 dark:text-red-400 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Overdue Contracts
            </CardTitle>
            <CardDescription>These contracts need immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.overdue_contracts.slice(0, 3).map((contract) => {
                const daysOverdue = Math.abs(getDaysUntilRenewal(contract.renewal_date))
                return (
                  <motion.div
                    key={contract.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-800"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {contract.contract_name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {contract.company_name}
                      </p>
                      <p className="text-xs text-red-600 dark:text-red-400">
                        Was due: {formatDate(contract.renewal_date)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="destructive">
                        {daysOverdue} days overdue
                      </Badge>
                      <Link to={`/contracts/edit/${contract.id}`}>
                        <Button variant="outline" size="sm">
                          Update
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}

export default Dashboard

