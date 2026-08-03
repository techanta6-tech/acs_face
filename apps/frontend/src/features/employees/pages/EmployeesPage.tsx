import { useState, FormEvent, useEffect } from 'react';
import {
  Users,
  Search,
  X,
  Check,
  Plus,
  // FolderOpen,
  // Sparkles,
  // Layers,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Save,
  RefreshCw,
  AlertTriangle,
  AlertCircle,
  QrCode,
  ShieldCheck,
  UserCheck,
  Mail,
  Phone
} from 'lucide-react';
import { getBackendUrl } from '../../../utils/config';

export interface UserRow {
  id: string;
  qrCode: string;
  isFaceRegistered: boolean;
  avatarUrl?: string;
  deviceUserId?: number;
  fullName?: string;
  phoneNumber?: string;
  email?: string;
  userType?: 'GUEST' | 'EMPLOYEE' | 'RESIDENT';
  status?: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  createdAt?: string;
  updatedAt?: string;
}

// Mock users shown ONLY when DB returns 0 items
const MOCK_USERS: UserRow[] = [
  {
    id: 'usr_mock_1',
    fullName: 'Phan Hữu Thiên Phúc',
    qrCode: 'QR_PHUC_1806',
    email: 'phucphan@company.com',
    phoneNumber: '0987654321',
    userType: 'EMPLOYEE',
    status: 'ACTIVE',
    isFaceRegistered: true,
  },
  {
    id: 'usr_mock_2',
    fullName: 'Trần Phước Lợi',
    qrCode: 'QR_LOI_1210',
    email: 'loi.tran@company.com',
    phoneNumber: '0912345678',
    userType: 'EMPLOYEE',
    status: 'ACTIVE',
    isFaceRegistered: false,
  },
  {
    id: 'usr_mock_3',
    fullName: 'Nguyễn Thị Mai',
    qrCode: 'QR_MAI_2508',
    email: 'mai.nguyen@guest.com',
    phoneNumber: '0933445566',
    userType: 'GUEST',
    status: 'ACTIVE',
    isFaceRegistered: true,
  }
];

export const EmployeesPage = () => {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'employees-list' | 'add-employee'>('employees-list');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isUsingMockData, setIsUsingMockData] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [isPerPageOpen, setIsPerPageOpen] = useState(false);
  const PER_PAGE_OPTIONS = [10, 20, 40, 50, 100];

  // Commented out unused Department/HumanGroup logic
  /*
  interface HumanGroup {
    id: string;
    name: string;
  }
  const [humanGroups, setHumanGroups] = useState<HumanGroup[]>([]);
  const fetchGroups = async () => { ... };
  */

  // Fetch users from new DB API
  const fetchUsers = async () => {
    setIsRefreshing(true);
    setIsError(false);
    setErrorMessage('');
    const baseUrl = getBackendUrl();
    try {
      const res = await fetch(`${baseUrl}/users`);
      if (!res.ok) {
        throw new Error(`HTTP Error ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setUsers(data);
        setIsUsingMockData(false);
      } else {
        // Count === 0 -> Use mock data and display warning flag
        setUsers(MOCK_USERS);
        setIsUsingMockData(true);
      }
    } catch (e: any) {
      console.error('Failed to load users from DB:', e.message);
      setIsError(true);
      setErrorMessage(e.message || 'Lỗi kết nối máy chủ');
      setUsers([]);
      setIsUsingMockData(false);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Add Employee Form State
  const [newForm, setNewForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    qrCode: '',
    userType: 'EMPLOYEE' as 'EMPLOYEE' | 'GUEST' | 'RESIDENT',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!newForm.fullName.trim()) {
      alert('Vui lòng nhập Họ và tên!');
      return;
    }

    setIsSubmitting(true);
    const baseUrl = getBackendUrl();
    try {
      const res = await fetch(`${baseUrl}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: newForm.fullName.trim(),
          email: newForm.email.trim() || undefined,
          phoneNumber: newForm.phoneNumber.trim() || undefined,
          qrCode: newForm.qrCode.trim() || undefined,
          userType: newForm.userType,
          status: newForm.status,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      setNewForm({
        fullName: '',
        email: '',
        phoneNumber: '',
        qrCode: '',
        userType: 'EMPLOYEE',
        status: 'ACTIVE',
      });
      setActiveSubTab('employees-list');
      await fetchUsers();
    } catch (err: any) {
      alert(`Tạo nhân viên thất bại: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered Users
  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      (u.fullName || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phoneNumber || '').includes(q) ||
      (u.qrCode || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative bg-[#0d0e12]">
      {/* Header Tab Navigator */}
      <div id="employee-tabs-bar" className="h-14 bg-[#181921] border-b border-[#252731] flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="text-xs text-slate-400 font-semibold tracking-wider">Nhân Viên</div>

          {/* Segmented Control */}
          <div className="flex bg-[#111218] p-1 rounded-full border border-[#2d2f3c] space-x-1">
            <button
              onClick={() => setActiveSubTab('employees-list')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                activeSubTab === 'employees-list'
                  ? 'bg-[#00a2e8]/10 text-[#00a2e8] shadow-lg shadow-[#00a2e8]/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users size={14} />
              <span>Quản lý nhân sự</span>
            </button>

            {/* Commented out Department Manage tab */}
            {/*
            <button className="...">Quản lý phòng ban</button>
            */}

            <button
              onClick={() => setActiveSubTab('add-employee')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                activeSubTab === 'add-employee'
                  ? 'bg-[#00a2e8]/10 text-[#00a2e8] shadow-lg shadow-[#00a2e8]/10'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Plus size={14} />
              <span>Thêm nhân viên</span>
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {showToast && (
          <div className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs px-3 py-1.5 rounded-lg animate-pulse">
            <Check size={14} />
            <span>Thêm nhân viên thành công</span>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto bg-[#111216] p-6 text-left">
        {activeSubTab === 'employees-list' ? (
          <div className="max-w-6xl mx-auto space-y-4">
            {/* Header & Controls Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#14151c] border border-[#21232d] p-4 rounded-xl shadow-md">
              <div>
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Users size={16} className="text-[#00a2e8]" />
                  Danh sách nhân sự ({filteredUsers.length})
                </h3>
              </div>

              <div className="flex items-center gap-3">
                {/* Search Input */}
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Tìm theo tên, email, QR..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-56 bg-[#181921] border border-[#2d2f3c] text-slate-200 text-xs rounded-xl pl-9 pr-3 py-1.5 focus:outline-none focus:border-[#00a2e8]"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                      <X size={12} />
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setActiveSubTab('add-employee')}
                  className="py-1.5 px-3 bg-[#00a2e8] hover:bg-[#008cc9] text-white rounded-xl text-xs font-bold transition shadow-lg shadow-[#00a2e8]/20 flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus size={14} />
                  <span>Thêm</span>
                </button>

                <button
                  onClick={fetchUsers}
                  disabled={isRefreshing}
                  className="py-1.5 px-3 bg-[#1c1d26] hover:bg-[#252632] border border-[#2d2f3c] text-slate-400 hover:text-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  title="Tải lại dữ liệu từ DB"
                >
                  <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} />
                  <span>Tải lại</span>
                </button>
              </div>
            </div>

            {/* ERROR BANNER (No Mock Data on Error) */}
            {isError && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-3">
                <AlertCircle size={18} className="shrink-0 text-rose-400" />
                <div className="flex-1">
                  <span className="font-bold">Lỗi tải dữ liệu từ CSDL:</span> {errorMessage}
                </div>
                <button onClick={fetchUsers} className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 rounded text-rose-200 font-semibold text-[11px] transition">
                  Thử lại
                </button>
              </div>
            )}

            {/* MOCK DATA INDICATOR BADGE (Shown ONLY when count is 0) */}
            {!isError && isUsingMockData && (
              <div className="px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center gap-2">
                <AlertTriangle size={15} className="shrink-0 text-amber-400" />
                <span>CSDL trống (0 nhân viên). <strong>Đang sử dụng dữ liệu mẫu (Mock Data)</strong>.</span>
              </div>
            )}

            {/* Users Table */}
            {!isError && (
              <div className="bg-[#14151c] border border-[#21232d] rounded-2xl overflow-hidden shadow-xl">
                {filteredUsers.length === 0 ? (
                  <div className="p-16 text-center text-slate-500 flex flex-col items-center justify-center">
                    <Users size={40} className="text-slate-600 mb-3 opacity-60" />
                    <span className="text-xs font-medium">Không tìm thấy nhân viên nào.</span>
                  </div>
                ) : (
                  <>
                    {(() => {
                      const totalItems = filteredUsers.length;
                      const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
                      const activePage = Math.min(currentPage, totalPages);
                      const startIndex = (activePage - 1) * itemsPerPage;
                      const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

                      return (
                        <>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="bg-[#181921] border-b border-[#21232d] text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  <th className="p-4 w-12 text-center">STT</th>
                                  <th className="p-4">Họ tên & Mã</th>
                                  <th className="p-4">Mã QR</th>
                                  <th className="p-4">Liên hệ</th>
                                  <th className="p-4">Loại người dùng</th>
                                  <th className="p-4">Trạng thái</th>
                                  {/* Commented out unused fields: maGiayTo, loaiGiayTo, ngayCap, noiCap, ngaySinh, gioiTinh, diaChi, human_group */}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#1e202b]">
                                {paginatedUsers.map((usr, index) => (
                                  <tr key={usr.id} className="hover:bg-[#181a24] transition text-xs">
                                    {/* STT */}
                                    <td className="p-4 text-center font-mono text-slate-400">{startIndex + index + 1}</td>

                                    {/* Profile & Name */}
                                    <td className="p-4">
                                      <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 rounded-full bg-[#00a2e8]/10 border border-[#00a2e8]/30 flex items-center justify-center text-[#00a2e8] font-bold text-xs shrink-0">
                                          {(usr.fullName || 'U').charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                          <div className="font-bold text-slate-100">{usr.fullName || 'Không tên'}</div>
                                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">{usr.id}</div>
                                        </div>
                                      </div>
                                    </td>

                                    {/* QR Code */}
                                    <td className="p-4">
                                      <div className="flex items-center space-x-1.5 font-mono text-slate-300">
                                        <QrCode size={13} className="text-[#00a2e8]" />
                                        <span>{usr.qrCode}</span>
                                      </div>
                                    </td>

                                    {/* Contact */}
                                    <td className="p-4">
                                      <div className="text-slate-300 font-medium">{usr.phoneNumber || 'N/A'}</div>
                                      <div className="text-[10px] text-slate-500 mt-0.5">{usr.email || 'N/A'}</div>
                                    </td>

                                    {/* User Type Badge */}
                                    <td className="p-4">
                                      <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                          usr.userType === 'GUEST'
                                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                            : usr.userType === 'RESIDENT'
                                            ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                            : 'bg-[#00a2e8]/10 text-[#00a2e8] border-[#00a2e8]/20'
                                        }`}
                                      >
                                        {usr.userType || 'EMPLOYEE'}
                                      </span>
                                    </td>

                                    {/* Status Badge */}
                                    <td className="p-4">
                                      <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                          usr.status === 'ACTIVE'
                                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                        }`}
                                      >
                                        {usr.status || 'ACTIVE'}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* Pagination Footer */}
                          <div className="h-14 bg-[#14151c] border-t border-[#21232d] px-4 flex items-center justify-between shrink-0">
                            <div className="flex items-center space-x-2">
                              <div className="relative">
                                <button
                                  onClick={() => setIsPerPageOpen((prev) => !prev)}
                                  className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#1f202b] rounded hover:bg-[#2c2d3c] text-slate-300 hover:text-white transition text-xs font-mono"
                                >
                                  <span>{itemsPerPage} / trang</span>
                                  <ChevronDown size={11} className={`transition-transform duration-150 ${isPerPageOpen ? 'rotate-180' : ''}`} />
                                </button>

                                {isPerPageOpen && (
                                  <>
                                    <div className="fixed inset-0 z-30" onClick={() => setIsPerPageOpen(false)} />
                                    <div className="absolute bottom-full left-0 mb-1 z-40 bg-[#1a1b25] border border-[#2d2f3e] rounded-lg shadow-xl overflow-hidden">
                                      {PER_PAGE_OPTIONS.map((opt) => (
                                        <button
                                          key={opt}
                                          onClick={() => {
                                            setItemsPerPage(opt);
                                            setCurrentPage(1);
                                            setIsPerPageOpen(false);
                                          }}
                                          className={`w-full px-5 py-1.5 text-xs text-left transition whitespace-nowrap ${
                                            opt === itemsPerPage ? 'bg-[#00a2e8]/15 text-[#00a2e8] font-semibold' : 'text-slate-300 hover:bg-[#00a2e8]/10'
                                          }`}
                                        >
                                          {opt} / trang
                                        </button>
                                      ))}
                                    </div>
                                  </>
                                )}
                              </div>

                              <span className="text-xs text-slate-400 font-mono">
                                Hiển thị <span className="text-white font-semibold">{totalItems > 0 ? startIndex + 1 : 0}</span>-
                                <span className="text-white font-semibold">{Math.min(startIndex + itemsPerPage, totalItems)}</span> /{' '}
                                <span className="text-white font-semibold">{totalItems}</span>
                              </span>
                            </div>

                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => setCurrentPage(1)}
                                disabled={activePage <= 1}
                                className="p-1.5 rounded hover:bg-[#1f202b] text-slate-400 hover:text-white disabled:opacity-30 transition"
                              >
                                <ChevronsLeft size={14} />
                              </button>
                              <button
                                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                                disabled={activePage <= 1}
                                className="p-1.5 rounded hover:bg-[#1f202b] text-slate-400 hover:text-white disabled:opacity-30 transition"
                              >
                                <ChevronLeft size={14} />
                              </button>
                              <span className="text-xs text-slate-400 font-mono px-2">
                                {activePage} / {totalPages}
                              </span>
                              <button
                                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                                disabled={activePage >= totalPages}
                                className="p-1.5 rounded hover:bg-[#1f202b] text-slate-400 hover:text-white disabled:opacity-30 transition"
                              >
                                <ChevronRight size={14} />
                              </button>
                              <button
                                onClick={() => setCurrentPage(totalPages)}
                                disabled={activePage >= totalPages}
                                className="p-1.5 rounded hover:bg-[#1f202b] text-slate-400 hover:text-white disabled:opacity-30 transition"
                              >
                                <ChevronsRight size={14} />
                              </button>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Form Thêm Nhân Viên Mới */
          <div className="max-w-2xl mx-auto bg-[#14151c] border border-[#21232d] rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#21232d] pb-4 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <UserCheck size={18} className="text-[#00a2e8]" />
                  Thêm nhân viên mới
                </h3>
                <p className="text-xs text-slate-400 mt-1">Nhập thông tin nhân viên để lưu vào CSDL mới.</p>
              </div>
              <button
                onClick={() => setActiveSubTab('employees-list')}
                className="p-1.5 bg-[#1f202b] hover:bg-[#2c2d3c] text-slate-400 hover:text-white rounded-lg transition"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              {/* Họ tên */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Họ và tên <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nguyễn Văn A"
                  value={newForm.fullName}
                  onChange={(e) => setNewForm({ ...newForm, fullName: e.target.value })}
                  className="w-full bg-[#181921] border border-[#2d2f3c] rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-[#00a2e8]"
                />
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="nguyenvana@company.com"
                    value={newForm.email}
                    onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                    className="w-full bg-[#181921] border border-[#2d2f3c] rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-[#00a2e8]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Số điện thoại</label>
                  <input
                    type="text"
                    placeholder="0987654321"
                    value={newForm.phoneNumber}
                    onChange={(e) => setNewForm({ ...newForm, phoneNumber: e.target.value })}
                    className="w-full bg-[#181921] border border-[#2d2f3c] rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-[#00a2e8]"
                  />
                </div>
              </div>

              {/* Mã QR Code */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Mã QR Code (để trống nếu tự sinh)</label>
                <input
                  type="text"
                  placeholder="QR_USER_12345"
                  value={newForm.qrCode}
                  onChange={(e) => setNewForm({ ...newForm, qrCode: e.target.value })}
                  className="w-full bg-[#181921] border border-[#2d2f3c] rounded-xl px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-[#00a2e8]"
                />
              </div>

              {/* UserType & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Loại người dùng</label>
                  <select
                    value={newForm.userType}
                    onChange={(e: any) => setNewForm({ ...newForm, userType: e.target.value })}
                    className="w-full bg-[#181921] border border-[#2d2f3c] rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-[#00a2e8]"
                  >
                    <option value="EMPLOYEE">Nhân viên (EMPLOYEE)</option>
                    <option value="GUEST">Khách (GUEST)</option>
                    <option value="RESIDENT">Cư dân (RESIDENT)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Trạng thái</label>
                  <select
                    value={newForm.status}
                    onChange={(e: any) => setNewForm({ ...newForm, status: e.target.value })}
                    className="w-full bg-[#181921] border border-[#2d2f3c] rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-[#00a2e8]"
                  >
                    <option value="ACTIVE">Hoạt động (ACTIVE)</option>
                    <option value="INACTIVE">Khóa / Không hoạt động (INACTIVE)</option>
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-[#21232d]">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('employees-list')}
                  className="px-4 py-2 bg-[#1f202b] hover:bg-[#2c2d3c] text-slate-300 rounded-xl text-xs font-semibold transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#00a2e8] hover:bg-[#008cc9] text-white rounded-xl text-xs font-bold transition shadow-lg shadow-[#00a2e8]/20 flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Save size={14} />
                  <span>{isSubmitting ? 'Đang lưu...' : 'Lưu nhân viên'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
