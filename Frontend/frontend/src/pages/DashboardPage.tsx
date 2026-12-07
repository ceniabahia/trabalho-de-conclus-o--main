
import { useEffect, useState, useCallback, useRef } from 'react'

import { dashboardService } from '../services/dashboardService'
import {
    conectarNotificacoes,
    receberNotificacao
} from '../services/notificacaoService'

import type {
    DashboardResumo,
    VendasPorDia,
    TopProduto,
    UltimaVenda,
    ProdutoEstoqueBaixo
} from '../types/Dashboard'

import { formatarMoeda } from '../utils/formatadores'

import CardResumo from '../components/dashboard/CardResumo'
import GraficoVendas from '../components/dashboard/GraficoVendas'
import TopProdutos from '../components/dashboard/TopProdutos'
import UltimasVendas from '../components/dashboard/UltimasVendas'
import EstoqueBaixo from '../components/dashboard/EstoqueBaixo'

type DadosNotificacao = {
    vendaId?: number
    mensagem?: string
    data?: string
}

function DashboardPage() {

    const [dias, setDias] = useState(30)

    const [resumo, setResumo] = useState<DashboardResumo | null>(null)
    const [vendasDia, setVendasDia] = useState<VendasPorDia[]>([])
    const [top, setTop] = useState<TopProduto[]>([])
    const [ultimas, setUltimas] = useState<UltimaVenda[]>([])
    const [estoque, setEstoque] = useState<ProdutoEstoqueBaixo[]>([])

    const [loading, setLoading] = useState(false)
    const [erro, setErro] = useState<string | null>(null)

    // Notificação visual
    const [notificacao, setNotificacao] =
        useState<DadosNotificacao | null>(null)

    // Histórico das notificações
    const [historico, setHistorico] =
        useState<DadosNotificacao[]>([])

    const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Carrega os dados do dashboard
    const carregar = useCallback(async () => {

        try {
            setLoading(true)
            setErro(null)

            const [r, v, t, u, e] = await Promise.all([
                dashboardService.resumo(dias),
                dashboardService.vendasPorDia(dias),
                dashboardService.topProdutos(dias, 5),
                dashboardService.ultimasVendas(5),
                dashboardService.estoqueBaixo(5)
            ])

            setResumo(r)
            setVendasDia(v)
            setTop(t)
            setUltimas(u)
            setEstoque(e)

        } catch (error) {
            console.error('Erro ao carregar dashboard:', error)
            setErro('Erro ao carregar o dashboard.')

        } finally {
            setLoading(false)
        }

    }, [dias])

    // Carregamento inicial e quando o período mudar
    useEffect(() => {
        carregar()
    }, [carregar])

    // Conexão com SignalR e recebimento das notificações
    useEffect(() => {

        let ativo = true

        const removerListener = receberNotificacao((dados: DadosNotificacao) => {

            if (!ativo) return

            console.log('Nova venda recebida!', dados)

            const novaNotificacao: DadosNotificacao = {
                ...dados,
                mensagem: dados?.mensagem ||
                    'Uma nova venda foi registrada!',
                data: dados?.data || new Date().toISOString()
            }

            // Atualiza os dados do dashboard
            carregar()

            // Exibe a notificação visual
            setNotificacao(novaNotificacao)

            // Adiciona ao histórico, mantendo somente as 10 últimas
            setHistorico(anteriores =>
                [novaNotificacao, ...anteriores].slice(0, 10)
            )

            // Reinicia o temporizador
            if (temporizador.current) {
                clearTimeout(temporizador.current)
            }

            temporizador.current = setTimeout(() => {
                setNotificacao(null)
            }, 4000)

        })

        const iniciarConexao = async () => {
            try {
                await conectarNotificacoes()

                if (ativo) {
                    console.log('Dashboard conectado ao SignalR!')
                }

            } catch (error) {
                console.error('Erro ao conectar SignalR:', error)
            }
        }

        iniciarConexao()

        return () => {
            ativo = false
            removerListener()
        }

    }, [carregar])

    // Limpa o temporizador ao sair da página
    useEffect(() => {
        return () => {
            if (temporizador.current) {
                clearTimeout(temporizador.current)
            }
        }
    }, [])

    // Layout dos componentes
    const linha = (colunas: string) => ({
        display: 'grid',
        gridTemplateColumns: colunas,
        gap: 16,
        marginBottom: 16
    })

    return (

        <div style={{ opacity: loading ? 0.6 : 1 }}>

            {/* Notificação visual de nova venda */}
            {notificacao && (
                <div
                    role="alert"
                    aria-live="polite"
                    style={{
                        position: 'fixed',
                        top: 20,
                        right: 20,
                        zIndex: 9999,
                        backgroundColor: '#ffffff',
                        color: '#222222',
                        borderLeft: '5px solid #16a34a',
                        borderRadius: 8,
                        padding: '16px 20px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.18)',
                        minWidth: 280,
                        maxWidth: 360,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12
                    }}
                >
                    <span style={{
                        fontSize: 28,
                        color: '#16a34a'
                    }}>
                        ✓
                    </span>

                    <div>
                        <strong style={{
                            display: 'block',
                            marginBottom: 5
                        }}>
                            Nova venda registrada!
                        </strong>

                        <span style={{ fontSize: 14 }}>
                            {notificacao.mensagem}
                        </span>

                        {notificacao.vendaId && (
                            <small style={{
                                display: 'block',
                                marginTop: 5,
                                color: '#666666'
                            }}>
                                Venda #{notificacao.vendaId}
                            </small>
                        )}
                    </div>
                </div>
            )}

            {/* Cabeçalho */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>

                <h1>📊 Dashboard</h1>

                <select
                    value={dias}
                    onChange={e => setDias(Number(e.target.value))}
                >
                    <option value={7}>Últimos 7 dias</option>
                    <option value={15}>Últimos 15 dias</option>
                    <option value={30}>Últimos 30 dias</option>
                </select>

            </div>

            {/* Histórico de notificações */}
            <details style={{
                marginBottom: 20,
                backgroundColor: '#ffffff',
                border: '1px solid #ddd',
                borderRadius: 8,
                padding: 15,
                color: '#333333'
            }}>

                <summary style={{
                    cursor: 'pointer',
                    fontWeight: 'bold'
                }}>
                    🔔 Histórico de notificações ({historico.length})
                </summary>

                <div style={{ marginTop: 15 }}>

                    {historico.length === 0 ? (

                        <p style={{ color: '#777' }}>
                            Nenhuma notificação recebida ainda.
                        </p>

                    ) : (

                        historico.map((item, index) => (

                            <div
                                key={`${item.vendaId ?? 'venda'}-${item.data}-${index}`}
                                style={{
                                    padding: 12,
                                    borderBottom: '1px solid #eee',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: 12
                                }}
                            >

                                <div>
                                    <strong style={{ color: '#16a34a' }}>
                                        ✓ Nova venda registrada!
                                    </strong>

                                    <p style={{ margin: '5px 0' }}>
                                        {item.mensagem}
                                    </p>

                                    <small style={{ color: '#777' }}>
                                        Venda #{item.vendaId ?? '—'}
                                    </small>
                                </div>

                                <small style={{
                                    color: '#777',
                                    whiteSpace: 'nowrap'
                                }}>
                                    {new Date(item.data || '').toLocaleString('pt-BR')}
                                </small>

                            </div>

                        ))

                    )}

                    {historico.length > 0 && (

                        <button
                            onClick={() => setHistorico([])}
                            style={{
                                marginTop: 12,
                                padding: '8px 12px',
                                border: 'none',
                                borderRadius: 5,
                                cursor: 'pointer',
                                backgroundColor: '#eee'
                            }}
                        >
                            Limpar histórico
                        </button>

                    )}

                </div>

            </details>

            {erro && (
                <p style={{ color: 'red' }}>
                    {erro}
                </p>
            )}

            {!resumo && loading && (
                <p>Carregando dashboard...</p>
            )}

            {resumo && (

                <div style={linha('repeat(4, 1fr)')}>

                    <CardResumo
                        icone="💰"
                        titulo="Faturamento"
                        destaque
                        valor={formatarMoeda(resumo.faturamento)}
                    />

                    <CardResumo
                        icone="🛒"
                        titulo="Vendas"
                        valor={String(resumo.totalVendas)}
                    />

                    <CardResumo
                        icone="🎯"
                        titulo="Ticket médio"
                        valor={formatarMoeda(resumo.ticketMedio)}
                    />

                    <CardResumo
                        icone="👤"
                        titulo="Clientes ativos"
                        valor={String(resumo.totalClientes)}
                    />

                </div>

            )}

            <div style={linha('2fr 1fr')}>

                <GraficoVendas dados={vendasDia} />

                <TopProdutos dados={top} />

            </div>

            <div style={linha('2fr 1fr')}>

                <UltimasVendas dados={ultimas} />

                <EstoqueBaixo dados={estoque} />

            </div>

        </div>
    )
}

export default DashboardPage
