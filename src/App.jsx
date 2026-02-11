import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Home, DollarSign, Percent, Calendar, TrendingUp, AlertCircle, Save } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

const MortgageComparator = () => {
  // 初始範例數據 (如果沒有快取時使用)
  const initialScenarios = [
    { id: 1, price: 15000000, years: 30, percent: 80, rate: 2.1 },
    { id: 2, price: 20000000, years: 40, percent: 75, rate: 2.3 },
  ];

  // 使用 lazy initializer 從 localStorage 讀取數據
  const [scenarios, setScenarios] = useState(() => {
    try {
      const savedData = localStorage.getItem('mortgageScenarios');
      return savedData ? JSON.parse(savedData) : initialScenarios;
    } catch (error) {
      console.error('讀取快取失敗:', error);
      return initialScenarios;
    }
  });

  const [form, setForm] = useState({
    price: '',
    years: '',
    percent: '',
    rate: ''
  });

  // 當 scenarios 改變時，自動儲存到 localStorage
  useEffect(() => {
    localStorage.setItem('mortgageScenarios', JSON.stringify(scenarios));
  }, [scenarios]);

  // 格式化貨幣
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 }).format(val);
  };

  // 格式化數字 (無貨幣符號)
  const formatNumber = (val) => {
    return new Intl.NumberFormat('zh-TW').format(Math.round(val));
  };

  // 本息平均攤還法計算
  const calculateMortgage = (price, years, percent, rate) => {
    const loanAmount = price * (percent / 100);
    const monthlyRate = rate / 100 / 12;
    const totalMonths = years * 12;
    
    // 如果利率為 0 (雖然少見)
    if (rate === 0) {
      const monthlyPayment = loanAmount / totalMonths;
      return {
        monthlyPayment,
        totalInterest: 0,
        totalPayment: loanAmount,
        loanAmount
      };
    }

    // PMT 公式: P * ( r(1+r)^n ) / ( (1+r)^n - 1 )
    const monthlyPayment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
    const totalPayment = monthlyPayment * totalMonths;
    const totalInterest = totalPayment - loanAmount;

    return {
      monthlyPayment,
      totalInterest,
      totalPayment,
      loanAmount
    };
  };

  // 處理輸入變更
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // 新增情境
  const addScenario = (e) => {
    e.preventDefault();
    if (!form.price || !form.years || !form.percent || !form.rate) return;

    const newScenario = {
      id: Date.now(),
      price: parseFloat(form.price),
      years: parseFloat(form.years),
      percent: parseFloat(form.percent),
      rate: parseFloat(form.rate),
    };

    setScenarios([...scenarios, newScenario]);
    setForm({ price: '', years: '', percent: '', rate: '' });
  };

  // 刪除情境
  const removeScenario = (id) => {
    setScenarios(scenarios.filter(s => s.id !== id));
  };

  // 清除所有紀錄 (重置)
  const resetAll = () => {
    if (window.confirm('確定要清除所有紀錄並恢復預設值嗎？')) {
      setScenarios(initialScenarios);
      localStorage.removeItem('mortgageScenarios');
    }
  };

  // 準備圖表數據
  const chartData = scenarios.map((s, index) => {
    const result = calculateMortgage(s.price, s.years, s.percent, s.rate);
    return {
      name: `情境 ${index + 1}`,
      monthlyPayment: Math.round(result.monthlyPayment),
      totalInterest: Math.round(result.totalInterest),
      loanAmount: Math.round(result.loanAmount),
      details: s
    };
  });

  // 配色方案
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-2 relative">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center justify-center gap-2">
            <Home className="w-8 h-8 text-blue-600" />
            房貸比較計算機
          </h1>
          <p className="text-slate-500">輸入不同條件，一次比較月付金與總利息差異</p>
          <div className="hidden md:flex absolute top-0 right-0 items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
             <Save className="w-3 h-3" /> 自動儲存中
          </div>
        </header>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Plus className="w-5 h-5 text-blue-500" />
              新增試算情境
            </h2>
            <button 
              onClick={resetAll}
              className="text-xs text-slate-400 hover:text-red-500 underline decoration-dotted"
            >
              重置所有數據
            </button>
          </div>
          <form onSubmit={addScenario} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600 flex items-center gap-1">
                <DollarSign className="w-3 h-3" /> 房屋總價 (元)
              </label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleInputChange}
                placeholder="例如: 15000000"
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> 貸款年限 (年)
              </label>
              <input
                type="number"
                name="years"
                value={form.years}
                onChange={handleInputChange}
                placeholder="例如: 30"
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600 flex items-center gap-1">
                <Percent className="w-3 h-3" /> 貸款成數 (%)
              </label>
              <input
                type="number"
                name="percent"
                value={form.percent}
                onChange={handleInputChange}
                placeholder="例如: 80"
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-600 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> 年利率 (%)
              </label>
              <input
                type="number"
                step="0.01"
                name="rate"
                value={form.rate}
                onChange={handleInputChange}
                placeholder="例如: 2.15"
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2 h-[42px]"
            >
              <Plus className="w-4 h-4" />
              加入比較
            </button>
          </form>
        </div>

        {/* Charts Section */}
        {scenarios.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Monthly Payment Chart */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800">每月還款金額 (本息平均攤還)</h3>
                <p className="text-sm text-slate-500">單位：新台幣元 (越低越輕鬆)</p>
              </div>
              {/* 強制設定 style height，確保即使 CSS 沒載入也能顯示圖表 */}
              <div className="h-[300px]" style={{ height: 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{fill: '#64748b'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fill: '#64748b'}} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value/1000}k`} />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      cursor={{fill: '#f1f5f9'}}
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    />
                    <Bar dataKey="monthlyPayment" name="月付金" radius={[4, 4, 0, 0]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Total Interest Chart */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-800">總利息支出</h3>
                <p className="text-sm text-slate-500">單位：新台幣元 (越低越划算)</p>
              </div>
              {/* 強制設定 style height */}
              <div className="h-[300px]" style={{ height: 300, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{fill: '#64748b'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fill: '#64748b'}} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value/10000}w`} />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)}
                      cursor={{fill: '#f1f5f9'}}
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    />
                    <Bar dataKey="totalInterest" name="總利息" radius={[4, 4, 0, 0]} barSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} fillOpacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
            <TrendingUp className="w-12 h-12 mb-4 opacity-50" />
            <p>請輸入上方條件並點擊「加入比較」以查看圖表</p>
          </div>
        )}

        {/* Detailed List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800">詳細數據列表</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-slate-500 text-sm border-b border-slate-100">
                  <th className="p-4 font-medium">情境</th>
                  <th className="p-4 font-medium">房屋總價</th>
                  <th className="p-4 font-medium">貸款條件</th>
                  <th className="p-4 font-medium">貸款金額</th>
                  <th className="p-4 font-medium text-blue-600 bg-blue-50/50">每月應付</th>
                  <th className="p-4 font-medium text-orange-600 bg-orange-50/50">總利息</th>
                  <th className="p-4 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="text-slate-700 text-sm">
                {scenarios.map((scenario, index) => {
                  const res = calculateMortgage(scenario.price, scenario.years, scenario.percent, scenario.rate);
                  return (
                    <tr key={scenario.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition">
                      <td className="p-4 font-bold flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }}></span>
                        情境 {index + 1}
                      </td>
                      <td className="p-4">{formatNumber(scenario.price)}</td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span>{scenario.years} 年</span>
                          <span className="text-slate-400 text-xs">{scenario.percent}% 成數, {scenario.rate}% 利率</span>
                        </div>
                      </td>
                      <td className="p-4">{formatNumber(res.loanAmount)}</td>
                      <td className="p-4 font-bold text-blue-600 bg-blue-50/30 text-base">
                        {formatNumber(res.monthlyPayment)}
                      </td>
                      <td className="p-4 font-bold text-orange-600 bg-orange-50/30 text-base">
                        {formatNumber(res.totalInterest)}
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => removeScenario(scenario.id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition"
                          title="刪除此情境"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {scenarios.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-400">
                      目前沒有數據，請新增情境
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Note */}
        <div className="flex items-start gap-2 text-xs text-slate-400 p-4">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>
            備註：以上計算採「本息平均攤還法」，未包含寬限期或其他手續費。實際還款金額以銀行最終核貸結果為準。
          </p>
        </div>

      </div>
    </div>
  );
};

export default MortgageComparator;
