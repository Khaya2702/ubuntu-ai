
import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ANALYTICS_DATA } from '../constants';

const AnalyticsDashboard: React.FC = () => {
    return (
        <div className="flex-grow bg-gray-50 bg-opacity-80 backdrop-blur-sm p-6 overflow-y-auto rounded-b-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Enhanced Analytics Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="bg-white p-4 rounded-lg shadow">
                    <h3 className="font-semibold text-gray-700 mb-2">Interaction Preference (Voice vs. Chat)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie data={ANALYTICS_DATA.interactionSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {ANALYTICS_DATA.interactionSplit.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white p-4 rounded-lg shadow">
                    <h3 className="font-semibold text-gray-700 mb-2">Conversion Rate (Qualified Leads)</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={ANALYTICS_DATA.conversionRate} layout="vertical">
                            <XAxis type="number" domain={[0, 100]} unit="%" />
                            <YAxis type="category" dataKey="name" width={60} />
                            <Tooltip formatter={(value) => `${value}%`} />
                            <Bar dataKey="rate" barSize={30}>
                                {ANALYTICS_DATA.conversionRate.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white p-4 rounded-lg shadow">
                    <h3 className="font-semibold text-gray-700 mb-2">Language Split</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie data={ANALYTICS_DATA.languageSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} label>
                                {ANALYTICS_DATA.languageSplit.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="bg-white p-4 rounded-lg shadow">
                    <h3 className="font-semibold text-gray-700 mb-2">MCP Tool Usage</h3>
                     <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={ANALYTICS_DATA.mcpToolUsage}>
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} angle={-15} textAnchor="end" height={50} />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" name="Calls">
                                {ANALYTICS_DATA.mcpToolUsage.map((entry, index) => (
                                     <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

            </div>
             <div className="mt-6 bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-lg">
                <p className="font-bold">Compliance Status: All POPIA requirements met ✅</p>
                <p>Voice interaction demonstrates a ~2x higher conversion rate, significantly improving lead quality and accessibility.</p>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
