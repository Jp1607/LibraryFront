import { Route, Routes } from 'react-router'
import { useAuth } from '../auth/auth'
import LLinkButton from '../components/buttons/LLinkButton'
import LAppShell from '../components/layoutComponents/LAppShell'
import LEmptyState from '../components/states/LEmptyState'
import ActivityPage from '../pages/admin/ActivityPage'
import SettingsPage from '../pages/admin/SettingsPage'
import UsersPage from '../pages/admin/UsersPage'
import AccountPage from '../pages/auth/AccountPage'
import BookDetailPage from '../pages/books/BookDetailPage'
import BookFormPage from '../pages/books/BookFormPage'
import BookListPage from '../pages/books/BookListPage'
import DashboardPage from '../pages/DashboardPage'
import DeskPage from '../pages/desk/DeskPage'
import LoanListPage from '../pages/loans/LoanListPage'
import BooksReadReportPage from '../pages/reports/BooksReadReportPage'
import LoansReportPage from '../pages/reports/LoansReportPage'
import ReportsPage from '../pages/reports/ReportsPage'
import StudentDetailPage from '../pages/students/StudentDetailPage'
import StudentFormPage from '../pages/students/StudentFormPage'
import StudentListPage from '../pages/students/StudentListPage'

export default function AppRoutes() {
  const { isAdmin } = useAuth()
  return (
    <Routes>
      <Route element={<LAppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="emprestar" element={<DeskPage />} />
        <Route path="acervo" element={<BookListPage />} />
        <Route path="acervo/novo" element={<BookFormPage />} />
        <Route path="acervo/:id" element={<BookDetailPage />} />
        <Route path="acervo/:id/editar" element={<BookFormPage />} />
        <Route path="leitores" element={<StudentListPage />} />
        <Route path="leitores/novo" element={<StudentFormPage />} />
        <Route path="leitores/:id" element={<StudentDetailPage />} />
        <Route path="leitores/:id/editar" element={<StudentFormPage />} />
        <Route path="relatorios" element={<ReportsPage />} />
        <Route path="relatorios/emprestados" element={<LoansReportPage key="on-loan" kind="on-loan" />} />
        <Route path="relatorios/atrasos" element={<LoansReportPage key="overdue" kind="overdue" />} />
        <Route path="relatorios/livros-lidos" element={<BooksReadReportPage />} />
        <Route path="emprestimos" element={<LoanListPage />} />
        <Route path="minha-conta" element={<AccountPage />} />
        {isAdmin && <Route path="usuarios" element={<UsersPage />} />}
        {isAdmin && <Route path="configuracoes" element={<SettingsPage />} />}
        {isAdmin && <Route path="atividades" element={<ActivityPage />} />}
        <Route path="*" element={<LEmptyState title="Página não encontrada" hint="O endereço pode ter mudado ou exigir outro perfil de acesso." action={<LLinkButton to="/" variant="contained">Ir para o início</LLinkButton>} />} />
      </Route>
    </Routes>
  )
}
