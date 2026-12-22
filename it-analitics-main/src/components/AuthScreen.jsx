import React, { useState } from 'react';
import { 
  BarChart3, 
  Lock, 
  Mail, 
  ArrowRight, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const { signIn, isConfigured } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setLoading(true);
    try {
      await signIn({ email, password });
    } catch (err) {
      console.error('Erro na autenticação:', err);
      setErrorMsg(err.message || 'Email ou senha incorretos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden font-sans">
      
      {/* Luzes de fundo com gradiente glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-md w-full relative z-10 space-y-8">
        
        {/* Cabeçalho de marca */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-2xl shadow-indigo-500/30 flex items-center justify-center mx-auto">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
              <BarChart3 className="w-8 h-8 text-indigo-400" />
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-black text-white tracking-tight">
              Grafana <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">Ticket Analytics</span>
            </h1>
            <p className="text-xs text-slate-400">
              Plataforma Executiva de Analytics de SLAs e Performance de TI
            </p>
          </div>
        </div>

        {/* Banner Informativo se Supabase não estiver configurado */}
        {!isConfigured && (
          <div className="glass-panel p-4 rounded-2xl border border-amber-500/40 bg-amber-950/30 text-amber-200 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Chave de Conexão Supabase Pendente no Ambiente Local</span>
            </div>
            <p className="opacity-90 leading-relaxed text-[11px]">
              Para rodar localmente no seu computador, você precisa colar a chave <code>anon public key</code> no arquivo <code>.env</code>.
            </p>
            <div className="pt-2 border-t border-amber-500/20 text-[11px] space-y-1">
              <p className="font-semibold text-amber-300">Como obter em 10 segundos:</p>
              <ol className="list-decimal list-inside space-y-0.5 opacity-90">
                <li>Acesse o painel: <a href="https://supabase.com/dashboard/project/apkmfhbiekmbriqxpgwp/settings/api" target="_blank" rel="noreferrer" className="underline font-bold hover:text-white">Configurações de API do Supabase</a></li>
                <li>Copie a chave pública chamada <strong>anon public</strong></li>
                <li>Cole no arquivo <code>.env</code> no campo <code>VITE_SUPABASE_ANON_KEY=...</code></li>
              </ol>
              <p className="text-[10px] text-amber-400/80 pt-1 italic">
                * Na Vercel, essa chave é injetada automaticamente ao fazer o Deploy da aplicação.
              </p>
            </div>
          </div>
        )}

        {/* Card do Formulário de Autenticação */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
          
          <div className="text-center border-b border-slate-800/80 pb-4">
            <h2 className="text-lg font-extrabold text-white flex items-center justify-center gap-2">
              <Lock className="w-5 h-5 text-indigo-400" />
              <span>Acesso Restrito ao Sistema</span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-1">
              Informe suas credenciais corporativas para acessar
            </p>
          </div>

          {/* Feedback de Erro */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Campo Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Endereço de Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@compania.com"
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Campo Senha */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Senha</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Botão Submeter */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-xs flex items-center justify-center space-x-2 transition-all shadow-lg shadow-indigo-500/25 mt-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Entrar no Sistema</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

        </div>

        {/* Rodapé descritivo */}
        <div className="text-center text-[11px] text-slate-500 space-y-1">
          <p>🔒 Autenticação protegida via Supabase Auth & PostgreSQL RLS</p>
          <p>Apenas usuários autorizados possuem acesso</p>
        </div>

      </div>
    </div>
  );
}
