"use client"

import React, { useState, useMemo } from "react"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from "recharts"
import { Info, TrendingUp, AlertTriangle, ArrowRight, PiggyBank, CreditCard } from "lucide-react"

// Compounding quarterly for Indian RD, approximate month-by-month maturity
function calculateRDMaturity(monthlyAmount: number, months: number, annualRate: number) {
    const r = annualRate / 100
    let maturity = 0
    for (let i = 0; i < months; i++) {
        const timeInYears = (months - i) / 12
        // Quarterly compounding: A = P(1 + r/4)^(4t)
        maturity += monthlyAmount * Math.pow(1 + r / 4, 4 * timeInYears)
    }
    return maturity
}

// Fixed EMI calculation
function calculateEMI(principal: number, months: number, annualRate: number) {
    const r = annualRate / 12 / 100 // monthly rate
    if (r === 0) return principal / months
    return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount)
}

export default function WaitVsBuyCalculator() {
    const [surplus, setSurplus] = useState<number>(15000)
    const [months, setMonths] = useState<number>(24)
    const [rdRate, setRdRate] = useState<number>(7.0)
    const [loanRate, setLoanRate] = useState<number>(14.0)

    // Calculations
    const calculatedData = useMemo(() => {
        // 1. If user saves the surplus in an RD
        const totalInvestedRD = surplus * months
        const rdMaturity = calculateRDMaturity(surplus, months, rdRate)
        const interestEarned = rdMaturity - totalInvestedRD

        // 2. The item cost they can afford is exactly the RD Maturity
        const targetItemCost = rdMaturity

        // 3. If they buy using a Loan today, they need to borrow targetItemCost.
        const loanEMI = calculateEMI(targetItemCost, months, loanRate)
        const totalPaidLoan = loanEMI * months
        const interestPaid = totalPaidLoan - targetItemCost

        // Generate Chart Data
        const chartData = []
        let currentLoanBalance = targetItemCost

        for (let i = 1; i <= months; i++) {
            // RD grows
            const rdValue = calculateRDMaturity(surplus, i, rdRate)

            // Loan decreases but out-of-pocket increases
            const outOfPocketLoan = loanEMI * i
            const outOfPocketRD = surplus * i

            chartData.push({
                month: `M${i}`,
                "RD Value (Wealth)": Math.round(rdValue),
                "Loan Outflow (Cost)": Math.round(outOfPocketLoan),
                "RD Outflow": Math.round(outOfPocketRD)
            })
        }

        return {
            totalInvestedRD,
            rdMaturity,
            interestEarned,
            targetItemCost,
            loanEMI,
            totalPaidLoan,
            interestPaid,
            chartData
        }
    }, [surplus, months, rdRate, loanRate])

    return (
        <div className="w-full max-w-6xl mx-auto p-4 space-y-6">
            <div className="text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-primary mb-3">Wait & Save vs. Buy Now</h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">See the real financial impact of taking a personal loan versus saving up for your purchase with a Recurring Deposit.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Input Section */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="border-t-4 border-t-primary shadow-md">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-primary" />
                                Financial Inputs
                            </CardTitle>
                            <CardDescription>Adjust sliders to see the impact</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-sm font-medium">Monthly Surplus</label>
                                    <span className="text-lg font-bold text-primary">{formatCurrency(surplus)}</span>
                                </div>
                                <Slider
                                    value={[surplus]}
                                    onValueChange={(val) => setSurplus(val[0])}
                                    min={2000}
                                    max={100000}
                                    step={1000}
                                    className="py-2"
                                />
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>₹2k</span>
                                    <span>₹1L</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-sm font-medium">Time Horizon</label>
                                    <span className="text-lg font-bold text-primary">{months} Months</span>
                                </div>
                                <Slider
                                    value={[months]}
                                    onValueChange={(val) => setMonths(val[0])}
                                    min={6}
                                    max={60}
                                    step={3}
                                    className="py-2"
                                />
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>6m</span>
                                    <span>5y</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 border-t pt-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">RD Rate (% p.a.)</label>
                                    <Input
                                        type="number"
                                        value={rdRate}
                                        onChange={(e) => setRdRate(Number(e.target.value))}
                                        step="0.1"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Loan Rate (% p.a.)</label>
                                    <Input
                                        type="number"
                                        value={loanRate}
                                        onChange={(e) => setLoanRate(Number(e.target.value))}
                                        step="0.1"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-secondary/30 border-none shadow-inner">
                        <CardContent className="p-4 flex items-start gap-3">
                            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                            <div className="text-sm text-foreground/80 space-y-1">
                                <p><strong>Calculations base:</strong></p>
                                <ul className="list-disc pl-4 space-y-1">
                                    <li>Recurring Deposit (RD) at ~{rdRate}% p.a. (Quarterly compounding)</li>
                                    <li>Personal Loan at ~{loanRate}% p.a. (Reducing balance)</li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Comparison Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Option A: Wait & Save */}
                        <Card className="relative overflow-hidden border-2 border-emerald-500/20 shadow-sm transition-all hover:shadow-md">
                            <div className="absolute top-0 right-0 p-3 opacity-10">
                                <PiggyBank className="w-16 h-16" />
                            </div>
                            <CardHeader className="pb-2">
                                <CardDescription className="uppercase tracking-wider font-semibold text-emerald-600">Option A: Wait & Save</CardDescription>
                                <CardTitle className="text-2xl">Recurring Deposit</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 relative z-10">
                                <div>
                                    <div className="text-sm text-muted-foreground mb-1">You will accumulate</div>
                                    <div className="text-3xl font-bold text-emerald-600">
                                        {formatCurrency(calculatedData.rdMaturity)}
                                    </div>
                                </div>
                                <div className="space-y-2 pt-4 border-t border-border/50">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Total Deposited:</span>
                                        <span className="font-medium">{formatCurrency(calculatedData.totalInvestedRD)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Interest Earned:</span>
                                        <span className="font-medium text-emerald-600">+{formatCurrency(calculatedData.interestEarned)}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Option B: Buy Now */}
                        <Card className="relative overflow-hidden border-2 border-destructive/20 shadow-sm transition-all hover:shadow-md">
                            <div className="absolute top-0 right-0 p-3 opacity-10">
                                <CreditCard className="w-16 h-16" />
                            </div>
                            <CardHeader className="pb-2">
                                <CardDescription className="uppercase tracking-wider font-semibold text-destructive">Option B: Buy Now</CardDescription>
                                <CardTitle className="text-2xl">Personal Loan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 relative z-10">
                                <div>
                                    <div className="text-sm text-muted-foreground mb-1">To buy the item today, EMI</div>
                                    <div className="text-3xl font-bold text-destructive">
                                        {formatCurrency(calculatedData.loanEMI)} <span className="text-xl font-normal text-muted-foreground">/mo</span>
                                    </div>
                                </div>
                                <div className="space-y-2 pt-4 border-t border-border/50">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Item Value:</span>
                                        <span className="font-medium">{formatCurrency(calculatedData.targetItemCost)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Total Paid:</span>
                                        <span className="font-medium">{formatCurrency(calculatedData.totalPaidLoan)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Interest Paid:</span>
                                        <span className="font-medium text-destructive">-{formatCurrency(calculatedData.interestPaid)}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Impact Banner */}
                    <div className="bg-primary text-primary-foreground p-5 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
                        <div className="space-y-1 text-center md:text-left">
                            <h3 className="text-lg font-semibold flex items-center justify-center md:justify-start gap-2">
                                <AlertTriangle className="w-5 h-5 text-amber-300" />
                                The Wealth Gap
                            </h3>
                            <p className="opacity-90 text-sm">Difference between saving and borrowing</p>
                        </div>
                        <div className="text-3xl font-bold text-amber-300">
                            {formatCurrency(calculatedData.interestPaid + calculatedData.interestEarned)}
                        </div>
                    </div>

                    {/* Chart Section */}
                    <Card className="shadow-sm">
                        <CardHeader>
                            <CardTitle>Wealth Growth vs Outflow Divergence</CardTitle>
                            <CardDescription>Visualizing how waiting builds wealth while borrowing drains it</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[300px] w-full mt-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={calculatedData.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorRd" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="colorLoan" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.5} />
                                        <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                                        <YAxis tickFormatter={(val) => `₹${(val / 1000)}k`} width={60} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                                        <Tooltip
                                            formatter={(value: number) => formatCurrency(value)}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Legend iconType="circle" />
                                        <Area type="monotone" dataKey="RD Value (Wealth)" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRd)" />
                                        <Area type="monotone" dataKey="Loan Outflow (Cost)" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorLoan)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <p className="text-xs text-muted-foreground text-center mt-12 px-4">
                <strong>Disclaimer:</strong> This calculator is for educational and illustrative purposes only. The interest rates used (RD: {rdRate}%, Loan: {loanRate}%) are approximations and subject to market volatility and RBI guidelines. Actual rates may vary depending on your bank and credit profile. This tool does not constitute financial advice.
            </p>
        </div>
    )
}
