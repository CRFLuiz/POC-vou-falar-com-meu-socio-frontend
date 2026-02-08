import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import '../App.css'

function Home() {
  const [link, setLink] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [actionPlan, setActionPlan] = useState(null)
  const [questions, setQuestions] = useState(null)
  const [proposal, setProposal] = useState(null)
  
  const [loadingAnalysis, setLoadingAnalysis] = useState(false)
  const [loadingPlan, setLoadingPlan] = useState(false)
  const [loadingQuestions, setLoadingQuestions] = useState(false)
  const [loadingProposal, setLoadingProposal] = useState(false)

  const [activeTab, setActiveTab] = useState('analysis') // 'analysis', 'plan', 'questions', 'proposal'
  const socketRef = useRef(null)

  // Helper to validate data integrity
  const isValidData = (data) => {
    if (!data) return false;
    if (typeof data !== 'object') return false;
    // Check if it's an empty object
    if (Object.keys(data).length === 0) return false;
    // Check for specific required fields based on probable structure (loose check)
    // If it has 'error' key, it's invalid for our purpose
    if (data.error) return false;
    
    return true;
  };

  const handleRefine = async (step, feedback) => {
    if (!feedback.trim()) return;
    
    // Clear subsequent states based on step to show loading
    if (step === 'analysis') {
        setLoadingAnalysis(true);
        setLoadingPlan(true);
        setLoadingQuestions(true);
        setLoadingProposal(true);
    } else if (step === 'plan') {
        setLoadingPlan(true);
        setLoadingQuestions(true);
        setLoadingProposal(true);
    } else if (step === 'questions') {
        setLoadingQuestions(true);
        setLoadingProposal(true);
    } else if (step === 'proposal') {
        setLoadingProposal(true);
    }

    const apiUrl = import.meta.env.VITE_API_URL || '';
    
    try {
        const response = await fetch(`${apiUrl}/refine`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                step,
                feedback,
                currentState: {
                    needs_analysis: analysis,
                    action_plan: actionPlan,
                    clarification_questions: questions,
                    proposal: proposal
                },
                socketId: socketRef.current ? socketRef.current.id : null
            })
        });

        if (!response.ok) throw new Error("Refinement failed");
        
        // Note: The UI updates will come via Socket, but we can also use the response if needed.
        // The socket logic already handles 'partial_result' which updates the state.
        
    } catch (error) {
        console.error("Refine error:", error);
        setMessage("❌ Erro ao enviar feedback.");
        // Reset loaders on error (simplified)
        setLoadingAnalysis(false);
        setLoadingPlan(false);
        setLoadingQuestions(false);
        setLoadingProposal(false);
    }
  };

  // Sub-component for Feedback (defined inside for access to props, could be outside)
  const FeedbackSection = ({ step }) => {
      const [feedback, setFeedback] = useState("");
      const [sending, setSending] = useState(false);

      const send = async () => {
          if (!feedback.trim()) return;
          setSending(true);
          await handleRefine(step, feedback);
          setFeedback("");
          setSending(false);
      };

      return (
          <div className="feedback-section">
              <h4>💬 O que você achou? (Refinar esta etapa)</h4>
              <textarea 
                  className="feedback-input" 
                  placeholder={`Digite seu feedback sobre ${step === 'analysis' ? 'a análise' : step === 'plan' ? 'o plano' : step === 'questions' ? 'as dúvidas' : 'a proposta'}...`}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  disabled={sending}
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    color: '#fff',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    width: '100%',
                    minHeight: '60px',
                    borderRadius: '12px',
                    padding: '12px 16px'
                  }}
              />
              <button 
                  className="feedback-btn" 
                  onClick={send} 
                  disabled={sending || !feedback.trim()}
                  style={{
                    alignSelf: 'flex-end',
                    background: 'linear-gradient(45deg, #646cff, #9f40ff)',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    cursor: sending || !feedback.trim() ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                    marginTop: '10px',
                    opacity: sending || !feedback.trim() ? 0.7 : 1
                  }}
              >
                  {sending ? 'Atualizando...' : 'Enviar Feedback e Atualizar'}
              </button>
          </div>
      );
  };

  useEffect(() => {
    // Initialize Socket Connection
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    socketRef.current = io(apiUrl);

    socketRef.current.on('connect', () => {
      console.log('Connected to socket:', socketRef.current.id);
    });

    socketRef.current.on('progress_update', (data) => {
      console.log('Progress:', data);
      setMessage(`🔄 ${data.message}`);
      
      if (data.type === 'partial_result') {
        if (data.data.type === 'analysis') {
          let needsData = data.data.data;
           if (typeof needsData === 'string') {
            try { needsData = JSON.parse(needsData) } catch (e) { console.error(e) }
          }
          if (isValidData(needsData)) {
            setAnalysis(needsData);
            setLoadingAnalysis(false);
            setLoadingPlan(true); 
            setActiveTab('analysis');
          }
        }
        if (data.data.type === 'plan') {
           let planData = data.data.data;
           if (typeof planData === 'string') {
            try { planData = JSON.parse(planData) } catch (e) { console.error(e) }
          }
          if (isValidData(planData)) {
            setActionPlan(planData);
            setLoadingPlan(false);
            setLoadingQuestions(true);
          }
        }
        if (data.data.type === 'questions') {
           let questionsData = data.data.data;
           if (typeof questionsData === 'string') {
            try { questionsData = JSON.parse(questionsData) } catch (e) { console.error(e) }
          }
          if (isValidData(questionsData)) {
            setQuestions(questionsData);
            setLoadingQuestions(false);
            setLoadingProposal(true);
          }
        }
        if (data.data.type === 'proposal') {
           let proposalData = data.data.data;
           if (typeof proposalData === 'string') {
            try { proposalData = JSON.parse(proposalData) } catch (e) { console.error(e) }
          }
          if (isValidData(proposalData)) {
            setProposal(proposalData);
            setLoadingProposal(false);
          }
        }
      }
      
      if (data.type === 'error') {
          // Stop all loaders on error
          setLoadingAnalysis(false);
          setLoadingPlan(false);
          setLoadingQuestions(false);
          setLoadingProposal(false);
      }
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Check Cache
    const cachedData = localStorage.getItem(`cache_${link}`);
    if (cachedData) {
        try {
            const parsed = JSON.parse(cachedData);
            console.log("Loaded from cache", parsed);
            
            // Validate Cache Content
            if (isValidData(parsed.needs_analysis)) {
                setAnalysis(parsed.needs_analysis);
                setActionPlan(isValidData(parsed.action_plan) ? parsed.action_plan : null);
                setQuestions(isValidData(parsed.clarification_questions) ? parsed.clarification_questions : null);
                setProposal(isValidData(parsed.proposal) ? parsed.proposal : null);
                
                setActiveTab('analysis');
                setMessage('✅ Carregado do cache.');
                return;
            } else {
                 console.log("Invalid cache data, clearing...");
                 localStorage.removeItem(`cache_${link}`);
            }
        } catch(err) {
            console.error("Cache parse error", err);
            localStorage.removeItem(`cache_${link}`);
        }
    }

     setAnalysis(null)
     setActionPlan(null)
     setQuestions(null)
     setProposal(null)
     setActiveTab('analysis')
     
     setLoadingAnalysis(true);
     setLoadingPlan(false);
     setLoadingQuestions(false);
     setLoadingProposal(false);
     
     // 1. Verificação se o usuário colocou algo
    if (!link.trim()) {
      setMessage('⚠️ Por favor, insira um link para continuar.')
      return
    }

    setLoading(true)
    setMessage('⏳ Iniciando webscraping...')

    const apiUrl = import.meta.env.VITE_API_URL || '';

    try {
      // 2. Chamada ao backend para fazer o webscraping
      const response = await fetch(`${apiUrl}/scrape`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          url: link,
          socketId: socketRef.current ? socketRef.current.id : null
        }),
      })

      if (!response.ok) {
        throw new Error('Falha ao obter dados do link')
      }

      // Check content-type to ensure JSON
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Resposta do servidor não é JSON");
      }

      const data = await response.json()
      
      console.log('=== RESPOSTA FINAL ===', data)
      
      // Only set states from final response if they haven't been set by socket yet
      // This prevents overwriting valid socket data with potentially null/old data
      // OR ensures final data fills in any gaps
      
      if (!analysis && isValidData(data.needs_analysis)) {
        let needsData = data.needs_analysis
        if (typeof needsData === 'string') {
          try { needsData = JSON.parse(needsData) } catch (e) { console.error(e) }
        }
        if (isValidData(needsData)) setAnalysis(needsData)
      }

      if ((!actionPlan || !isValidData(actionPlan)) && isValidData(data.action_plan)) {
        let planData = data.action_plan
        if (typeof planData === 'string') {
          try { planData = JSON.parse(planData) } catch (e) { console.error(e) }
        }
        if (isValidData(planData)) setActionPlan(planData)
      }

      if ((!questions || !isValidData(questions)) && isValidData(data.clarification_questions)) {
        let questionsData = data.clarification_questions
        if (typeof questionsData === 'string') {
          try { questionsData = JSON.parse(questionsData) } catch (e) { console.error(e) }
        }
        if (isValidData(questionsData)) setQuestions(questionsData)
      }

      if ((!proposal || !isValidData(proposal)) && isValidData(data.proposal)) {
        let proposalData = data.proposal
        if (typeof proposalData === 'string') {
          try { proposalData = JSON.parse(proposalData) } catch (e) { console.error(e) }
        }
        if (isValidData(proposalData)) setProposal(proposalData)
      }
      
      setMessage('✅ Sucesso! Processo concluído.')
      
      // Save to Cache (Only if we have meaningful data)
      if (analysis || isValidData(data.needs_analysis)) {
        const finalData = {
            needs_analysis: analysis || data.needs_analysis,
            action_plan: actionPlan || data.action_plan,
            clarification_questions: questions || data.clarification_questions,
            proposal: proposal || data.proposal
        };
        localStorage.setItem(`cache_${link}`, JSON.stringify(finalData));
      }
      
      setLink('')
    } catch (error) {
      console.error('Erro:', error)
      setMessage('❌ Erro ao processar o link. Verifique o console.')
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(''), 5000)
    }
  }

  const renderValue = (value) => {
    if (!value) return "N/A"
    if (typeof value === 'string') return value
    if (Array.isArray(value)) {
      return (
        <ul style={{ paddingLeft: '20px', margin: '5px 0' }}>
          {value.map((item, i) => <li key={i}>{typeof item === 'object' ? renderValue(item) : item}</li>)}
        </ul>
      )
    }
    if (typeof value === 'object') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {Object.entries(value).map(([key, val]) => (
            <div key={key}>
              <span style={{ opacity: 0.7, textTransform: 'capitalize' }}>{key.replace(/_/g, ' ')}:</span> {typeof val === 'object' ? renderValue(val) : String(val)}
            </div>
          ))}
        </div>
      )
    }
    return String(value)
  }

  // Helper for Loading Overlay
  const LoadingOverlay = () => (
    <div className="loading-overlay">
      <div className="spinner"></div>
    </div>
  );

  return (
    <div className="container">
      <div className="card">
        <h1>Vou Falar Com Meu Sócio</h1>
        <p className="subtitle">Analise projetos freelance e gere planos de ação estratégicos com IA.</p>
        
        <form onSubmit={handleSubmit} className="input-group" noValidate>
          <div className="input-wrapper">
            <input
              type="url"
              className="link-input"
              placeholder="Cole o link do projeto (Upwork, Freelancer, etc...)"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              disabled={loading}
            />
          </div>
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Analisando...' : 'Analisar Projeto'}
          </button>
        </form>

        {message && (
          <div className={`message ${message.includes('Erro') || message.includes('⚠️') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>

      {/* Footer Panel */}
      {(analysis || loadingAnalysis) && (
        <div className="analysis-footer">
          <div className="analysis-content">
            
            {/* Tabs */}
            <div className="tabs">
              <button 
                className={`tab-btn ${activeTab === 'analysis' ? 'active' : ''}`}
                onClick={() => setActiveTab('analysis')}
                disabled={loadingAnalysis && !analysis}
              >
                {loadingAnalysis && !analysis ? '⏳ Gerando Análise...' : '🧠 Análise'}
              </button>
              
              {(actionPlan || loadingPlan) && (
                  <button 
                    className={`tab-btn ${activeTab === 'plan' ? 'active' : ''}`}
                    onClick={() => setActiveTab('plan')}
                    disabled={loadingPlan && !actionPlan}
                  >
                    {loadingPlan && !actionPlan ? '⏳ Gerando Plano...' : '📋 Plano'}
                  </button>
              )}

              {(questions || loadingQuestions) && (
                  <button 
                    className={`tab-btn ${activeTab === 'questions' ? 'active' : ''}`}
                    onClick={() => setActiveTab('questions')}
                    disabled={loadingQuestions && !questions}
                  >
                     {loadingQuestions && !questions ? '⏳ Gerando Dúvidas...' : '❓ Dúvidas'}
                  </button>
              )}

              {(proposal || loadingProposal) && (
                  <button 
                    className={`tab-btn ${activeTab === 'proposal' ? 'active' : ''}`}
                    onClick={() => setActiveTab('proposal')}
                    disabled={loadingProposal && !proposal}
                  >
                     {loadingProposal && !proposal ? '⏳ Gerando Proposta...' : '📝 Proposta'}
                  </button>
              )}
              
              <button className="close-analysis" onClick={() => { setAnalysis(null); setActionPlan(null); setQuestions(null); setProposal(null); }}>×</button>
            </div>

            {/* Content Area */}
            <div className="tab-content">
              {activeTab === 'analysis' && analysis && (
                <div className="analysis-grid-wrapper" style={{ position: 'relative' }}>
                  {loadingAnalysis && <LoadingOverlay />}
                  <div className="analysis-grid">
                    <div className="analysis-item">
                      <strong>Problema Central:</strong>
                      <div>{renderValue(analysis.core_problem)}</div>
                    </div>
                    <div className="analysis-item">
                      <strong>Perfil Ideal:</strong>
                      <div>{renderValue(analysis.ideal_candidate_profile)}</div>
                    </div>
                    <div className="analysis-item">
                      <strong>Requisitos Implícitos:</strong>
                      <div>{renderValue(analysis.implicit_requirements)}</div>
                    </div>
                    <div className="analysis-item">
                      <strong>Métricas de Sucesso:</strong>
                      <div>{renderValue(analysis.success_metrics)}</div>
                    </div>
                  </div>
                  <FeedbackSection step="analysis" />
                </div>
              )}

              {activeTab === 'plan' && actionPlan && (
                <div className="plan-container" style={{ position: 'relative' }}>
                  {loadingPlan && <LoadingOverlay />}
                  <div className="plan-header">
                    <div className="strategy-box">
                      <strong>Estratégia:</strong> {actionPlan.strategy || "N/A"}
                    </div>
                    <div className="meta-box">
                      <span>⏱️ {actionPlan.estimated_timeline || "N/A"}</span>
                    </div>
                  </div>
                  
                  <div className="phases-list">
                    {Array.isArray(actionPlan.phases) ? (
                      actionPlan.phases.map((phase, i) => (
                        <div key={i} className="phase-card">
                          <h4>{phase.name || `Fase ${i + 1}`}</h4>
                          <div className="phase-body">
                            <strong>Tarefas:</strong>
                            {renderValue(phase.tasks)}
                            <div style={{marginTop: '10px'}}>
                              <strong>Entregáveis:</strong> {phase.deliverables ? renderValue(phase.deliverables) : "N/A"}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p>Nenhuma fase encontrada no plano.</p>
                    )}
                  </div>

                  <div className="tech-stack">
                    <strong>🛠️ Tech Stack Recomendada:</strong>
                    <div>{renderValue(actionPlan.tech_stack_recommendation)}</div>
                  </div>
                  <FeedbackSection step="plan" />
                </div>
              )}

              {activeTab === 'questions' && questions && (
                <div className="questions-container" style={{ padding: '20px', overflowY: 'auto', maxHeight: '100%', position: 'relative' }}>
                   {loadingQuestions && <LoadingOverlay />}
                   <div style={{ marginBottom: '20px', backgroundColor: '#fff3cd', padding: '15px', borderRadius: '8px', color: '#856404' }}>
                    <strong>⚠️ Pontos de Atenção para Reunião</strong>
                    <p>Use estas perguntas para alinhar expectativas e evitar problemas futuros.</p>
                   </div>
                   
                   <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                     <div className="question-group">
                        <h3 style={{ borderBottom: '2px solid #007bff', paddingBottom: '5px', marginBottom: '10px' }}>🎯 Estratégicas</h3>
                        {renderValue(questions.strategic_questions)}
                     </div>
                     <div className="question-group">
                        <h3 style={{ borderBottom: '2px solid #28a745', paddingBottom: '5px', marginBottom: '10px' }}>💻 Técnicas</h3>
                        {renderValue(questions.technical_questions)}
                     </div>
                     <div className="question-group">
                        <h3 style={{ borderBottom: '2px solid #dc3545', paddingBottom: '5px', marginBottom: '10px' }}>🔍 Escopo</h3>
                        {renderValue(questions.scope_clarifications)}
                     </div>
                     <div className="question-group">
                        <h3 style={{ borderBottom: '2px solid #ffc107', paddingBottom: '5px', marginBottom: '10px' }}>💰 Prazo & Budget</h3>
                        {renderValue(questions.timeline_budget_questions)}
                     </div>
                   </div>
                   
                   <div style={{ marginTop: '20px' }}>
                      <h3 style={{ borderBottom: '2px solid #6c757d', paddingBottom: '5px', marginBottom: '10px' }}>🤝 Expectativas do Cliente</h3>
                      {renderValue(questions.client_expectations)}
                   </div>
                   <FeedbackSection step="questions" />
                </div>
              )}

              {activeTab === 'proposal' && proposal && (
                <div className="proposal-container" style={{ padding: '20px', overflowY: 'auto', maxHeight: '100%', position: 'relative' }}>
                   {loadingProposal && <LoadingOverlay />}
                   <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                     <div style={{ flex: 1, backgroundColor: '#d4edda', padding: '15px', borderRadius: '8px', color: '#155724', textAlign: 'center' }}>
                        <strong>💰 Valor Estimado</strong>
                        <div style={{ fontSize: '1.5em', fontWeight: 'bold' }}>R$ {proposal.estimated_value}</div>
                     </div>
                     <div style={{ flex: 1, backgroundColor: '#cce5ff', padding: '15px', borderRadius: '8px', color: '#004085', textAlign: 'center' }}>
                        <strong>⏱️ Tempo Estimado</strong>
                        <div style={{ fontSize: '1.5em', fontWeight: 'bold' }}>{proposal.estimated_time}</div>
                     </div>
                   </div>

                   <div style={{ position: 'relative', border: '1px solid #ddd', borderRadius: '8px', padding: '20px', backgroundColor: '#f8f9fa', color: '#333' }}>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(proposal.proposal_text);
                          alert('Proposta copiada para a área de transferência!');
                        }}
                        style={{ 
                          position: 'absolute', 
                          top: '10px', 
                          right: '10px', 
                          padding: '5px 10px', 
                          cursor: 'pointer',
                          backgroundColor: '#007bff',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '0.9em'
                        }}
                      >
                        📋 Copiar Texto
                      </button>
                      
                      <h3 style={{ marginTop: 0, marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px', color: '#333' }}>📄 Texto da Proposta</h3>
                      <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '1.1em', lineHeight: '1.6', color: '#333' }}>
                        {proposal.proposal_text}
                      </div>
                   </div>
                   <FeedbackSection step="proposal" />
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  )
}

export default Home
