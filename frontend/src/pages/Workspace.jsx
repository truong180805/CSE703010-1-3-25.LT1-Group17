import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import * as XLSX from 'xlsx'; // Import thư viện Excel

function Workspace() {
    const navigate = useNavigate();
    const username = localStorage.getItem('username');
    const token = localStorage.getItem('token');

    const defaultTab = {
        id: Date.now(), name: 'New Request', url: '', method: 'GET',
        headers: '{\n  "Content-Type": "application/json"\n}', body: '',
        expectedStatus: '', expectedBody: '', result: null, loading: false, errorMsg: ''
    };

    const [tabs, setTabs] = useState([{ ...defaultTab }]);
    const [activeTabId, setActiveTabId] = useState(tabs[0].id);
    
    // --- STATE QUẢN LÝ LỊCH SỬ, PHÂN TRANG & BỘ LỌC ---
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [historyList, setHistoryList] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const activeTab = tabs.find(tab => tab.id === activeTabId) || tabs[0];

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const addNewTab = () => {
        const newTab = { ...defaultTab, id: Date.now() };
        setTabs([...tabs, newTab]);
        setActiveTabId(newTab.id);
    };

    const closeTab = (e, id) => {
        e.stopPropagation();
        if (tabs.length === 1) return;
        const newTabs = tabs.filter(tab => tab.id !== id);
        setTabs(newTabs);
        if (activeTabId === id) setActiveTabId(newTabs[newTabs.length - 1].id);
    };

    const handleChange = (e) => {
        const updatedTabs = tabs.map(tab => {
            if (tab.id === activeTabId) {
                let tabName = tab.name;
                if (e.target.name === 'url') {
                    const urlObj = e.target.value.split('/').pop();
                    tabName = urlObj ? urlObj : 'New Request';
                }
                return { ...tab, [e.target.name]: e.target.value, name: tabName };
            }
            return tab;
        });
        setTabs(updatedTabs);
    };

    const updateTabState = (updates) => {
        setTabs(prev => prev.map(tab => tab.id === activeTabId ? { ...tab, ...updates } : tab));
    };

    const runTest = async () => {
        updateTabState({ loading: true, errorMsg: '', result: null });
        try {
            const parsedHeaders = activeTab.headers ? JSON.parse(activeTab.headers) : {};
            const parsedBody = activeTab.body ? JSON.parse(activeTab.body) : {};
            const parsedExpectedBody = activeTab.expectedBody ? JSON.parse(activeTab.expectedBody) : null;

            const payload = {
                url: activeTab.url, method: activeTab.method,
                headers: parsedHeaders, body: parsedBody,
                expectedStatus: activeTab.expectedStatus ? Number(activeTab.expectedStatus) : null,
                expectedBody: parsedExpectedBody
            };

            const response = await axios.post('http://localhost:5000/api/test/run', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            updateTabState({ result: response.data, loading: false });
        } catch (err) {
            if (err instanceof SyntaxError) {
                updateTabState({ errorMsg: 'Lỗi định dạng JSON!', loading: false });
            } else if (err.response?.status === 401) {
                handleLogout();
            } else {
                updateTabState({ errorMsg: 'Không thể kết nối tới Server!', loading: false });
            }
        }
    };

    // --- HÀM TẢI LỊCH SỬ CÓ PHÂN TRANG VÀ LỌC ---
    const fetchHistory = async (page = 1) => {
        setLoadingHistory(true);
        setIsHistoryOpen(true);
        try {
            const params = { page, limit: 10 }; // Mặc định lấy 10 dòng mỗi trang
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const response = await axios.get('http://localhost:5000/api/test/history', {
                headers: { Authorization: `Bearer ${token}` },
                params: params // Axios tự động nối tham số thành ?page=1&limit=10...
            });
            
            setHistoryList(response.data.data);
            setCurrentPage(response.data.pagination.currentPage);
            setTotalPages(response.data.pagination.totalPages);
        } catch (error) {
            console.error("Lỗi lấy lịch sử", error);
        } finally {
            setLoadingHistory(false);
        }
    };

    // --- HÀM XUẤT EXCEL CHUẨN ---
    const exportExcel = async () => {
        try {
            // Lấy toàn bộ dữ liệu thỏa mãn bộ lọc để xuất báo cáo (limit=10000)
            const params = { page: 1, limit: 10000 }; 
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const response = await axios.get('http://localhost:5000/api/test/history', {
                headers: { Authorization: `Bearer ${token}` },
                params: params
            });

            const dataToExport = response.data.data;
            if (dataToExport.length === 0) return alert('Không có dữ liệu để xuất trong khoảng thời gian này!');

            // Định dạng lại dữ liệu cho đẹp trước khi đưa vào Excel
            const formattedData = dataToExport.map((item, index) => ({
                "STT": index + 1,
                "Ngày Test": new Date(item.createdAt).toLocaleString('vi-VN'),
                "Method": item.method,
                "URL": item.url,
                "Expected Status": item.expected?.status || 'Bỏ qua',
                "Actual Status": item.actual?.status || 'N/A',
                "Response Time (ms)": item.responseTime,
                "Kết Quả": item.overallResult
            }));

            // Tạo Worksheet và Workbook bằng thư viện xlsx
            const worksheet = XLSX.utils.json_to_sheet(formattedData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Bao_Cao_Test");
            
            // Tải file về
            XLSX.writeFile(workbook, `Bao_Cao_Kiem_Thu_${username}_${Date.now()}.xlsx`);
            
        } catch (error) {
            alert('Lỗi khi xuất báo cáo!');
        }
    };

    return (
        <div className="workspace-container">
            <header className="workspace-header">
                <div className="logo-area">
                    <h2>API Tester <span className="badge pass-bg" style={{fontSize: '12px', padding: '4px 8px'}}>PRO</span></h2>
                </div>
                <div className="user-area">
                    <button onClick={() => fetchHistory(1)} className="history-btn">🕒 Lịch sử & Báo cáo</button>
                    <span>Xin chào, <strong>{username}</strong></span>
                    <button onClick={handleLogout} className="logout-btn">Đăng xuất</button>
                </div>
            </header>

            <div className="tabs-bar">
                {tabs.map(tab => (
                    <div key={tab.id} className={`tab-item ${activeTabId === tab.id ? 'active' : ''}`} onClick={() => setActiveTabId(tab.id)}>
                        <span className={`method-text ${tab.method.toLowerCase()}`}>{tab.method}</span>
                        <span className="tab-name">{tab.name}</span>
                        {tabs.length > 1 && <button className="close-tab" onClick={(e) => closeTab(e, tab.id)}>✕</button>}
                    </div>
                ))}
                <button className="add-tab-btn" onClick={addNewTab}>+ Mới</button>
            </div>

            <div className="workspace-content">
                {/* ... (Phần form nhập liệu và hiển thị kết quả giữ nguyên, đã bao gồm ở trên) ... */}
                <div className="panel input-panel">
                    <div className="panel-header"><h3>Cấu hình Request</h3></div>
                    <div className="form-group row" style={{ display: 'flex', gap: '10px' }}>
                        <select name="method" value={activeTab.method} onChange={handleChange} className="method-select">
                            <option value="GET">GET</option><option value="POST">POST</option>
                            <option value="PUT">PUT</option><option value="DELETE">DELETE</option>
                        </select>
                        <input type="text" name="url" value={activeTab.url} onChange={handleChange} placeholder="Nhập API URL..." style={{ flex: 1 }}/>
                        <button onClick={runTest} disabled={activeTab.loading} className="run-btn" style={{ width: '120px', margin: 0 }}>
                            {activeTab.loading ? 'Đang gửi...' : 'Gửi Test'}
                        </button>
                    </div>

                    <div className="form-group"><label>Headers (JSON)</label><textarea name="headers" value={activeTab.headers} onChange={handleChange} rows="3"></textarea></div>
                    <div className="form-group"><label>Request Body (JSON)</label><textarea name="body" value={activeTab.body} onChange={handleChange} rows="4"></textarea></div>

                    <div className="expected-section">
                        <h4>Tiêu chí Kỳ vọng (Expected)</h4>
                        <div className="form-group row" style={{ display: 'flex', gap: '15px' }}>
                            <div style={{ flex: 1 }}><label>Status Code</label><input type="number" name="expectedStatus" value={activeTab.expectedStatus} onChange={handleChange} /></div>
                        </div>
                        <div className="form-group"><label>Response Body (Partial Match)</label><textarea name="expectedBody" value={activeTab.expectedBody} onChange={handleChange} rows="4"></textarea></div>
                    </div>
                    {activeTab.errorMsg && <div className="alert error" style={{marginTop: '15px'}}>{activeTab.errorMsg}</div>}
                </div>

                <div className="panel result-panel">
                    <div className="panel-header"><h3>Kết quả Kiểm thử</h3></div>
                    {!activeTab.result && !activeTab.loading && <div className="empty-state"><p>Chưa có kết quả. Hãy điền thông tin và bấm "Gửi Test".</p></div>}
                    {activeTab.loading && <div className="empty-state loading-state"><p>Đang thực thi Test Case...</p></div>}
                    {activeTab.result && !activeTab.loading && (
                        <div className="result-content">
                            <div className="result-summary">
                                <div className={`badge ${activeTab.result.overallResult === 'PASS' ? 'pass-bg' : 'fail-bg'}`}>{activeTab.result.overallResult}</div>
                                <span className="time-metric">⏱ Thời gian: {activeTab.result.responseTime} ms</span>
                                <span className="status-metric">🚦 Status: {activeTab.result.actual.status}</span>
                            </div>
                            <table className="report-table">
                                <thead><tr><th>Kiểm tra</th><th>Kỳ vọng (Expected)</th><th>Thực tế (Actual)</th><th>Đánh giá</th></tr></thead>
                                <tbody>
                                    <tr><td>Status</td><td>{activeTab.result.expected.status || 'Bỏ qua'}</td><td>{activeTab.result.actual.status}</td><td className={activeTab.result.statusResult === 'PASS' ? 'text-green' : 'text-red'}>{activeTab.result.statusResult}</td></tr>
                                    <tr><td>Body</td><td><pre>{JSON.stringify(activeTab.result.expected.body, null, 2)}</pre></td><td><div className="scroll-box"><pre>{JSON.stringify(activeTab.result.actual.body, null, 2)}</pre></div></td><td className={activeTab.result.bodyResult === 'PASS' ? 'text-green' : 'text-red'}>{activeTab.result.bodyResult}</td></tr>
                                </tbody>
                            </table>
                            {activeTab.result.errorDetails.length > 0 && (
                                <div className="error-details-box"><h4>Chi tiết lỗi phát hiện:</h4><ul>{activeTab.result.errorDetails.map((err, idx) => <li key={idx}>{err}</li>)}</ul></div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* --- GIAO DIỆN MODAL LỊCH SỬ NÂNG CẤP --- */}
            {isHistoryOpen && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ width: '900px' }}>
                        <div className="modal-header">
                            <h3>Lịch sử & Báo cáo Kiểm thử</h3>
                            <button className="close-modal" onClick={() => setIsHistoryOpen(false)}>✕</button>
                        </div>
                        
                        {/* Thanh công cụ Lọc (Filter) */}
                        <div className="filter-bar">
                            <div className="filter-group">
                                <label>Từ ngày:</label>
                                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                            </div>
                            <div className="filter-group">
                                <label>Đến ngày:</label>
                                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                            </div>
                            <button className="filter-btn" onClick={() => fetchHistory(1)}>🔍 Lọc dữ liệu</button>
                        </div>

                        <div className="modal-body">
                            {loadingHistory ? (
                                <p style={{textAlign: 'center', marginTop: '20px'}}>Đang tải dữ liệu...</p>
                            ) : historyList.length === 0 ? (
                                <p style={{textAlign: 'center', marginTop: '20px'}}>Không tìm thấy dữ liệu phù hợp.</p>
                            ) : (
                                <table className="report-table">
                                    <thead>
                                        <tr>
                                            <th>Thời gian</th>
                                            <th>Method</th>
                                            <th>URL</th>
                                            <th>Phản hồi</th>
                                            <th>Kết quả</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {historyList.map(item => (
                                            <tr key={item._id}>
                                                <td>{new Date(item.createdAt).toLocaleString('vi-VN')}</td>
                                                <td className={`text-bold ${item.method === 'GET' ? 'text-green' : 'text-red'}`}>{item.method}</td>
                                                <td style={{maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{item.url}</td>
                                                <td>{item.responseTime} ms</td>
                                                <td>
                                                    <span className={`badge ${item.overallResult === 'PASS' ? 'pass-bg' : 'fail-bg'}`} style={{fontSize: '12px', padding: '4px 8px'}}>
                                                        {item.overallResult}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                        
                        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            {/* Phân trang (Pagination) */}
                            <div className="pagination">
                                <button disabled={currentPage === 1} onClick={() => fetchHistory(currentPage - 1)}>
                                    ◀ Trước
                                </button>
                                <span>Trang <strong>{currentPage}</strong> / {totalPages || 1}</span>
                                <button disabled={currentPage === totalPages || totalPages === 0} onClick={() => fetchHistory(currentPage + 1)}>
                                    Sau ▶
                                </button>
                            </div>

                            <button onClick={exportExcel} className="run-btn" style={{width: 'auto', padding: '8px 20px', background: '#10b981'}}>
                                📥 Xuất Excel (.xlsx)
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Workspace;