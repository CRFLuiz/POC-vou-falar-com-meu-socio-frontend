import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Home from './Home';
import { io } from 'socket.io-client';

// Mock socket.io-client
vi.mock('socket.io-client');

describe('Home Component - Progressive Rendering', () => {
  let mockSocket;
  let mockEmit;
  let mockOn;
  let mockDisconnect;

  beforeEach(() => {
    // Reset Mocks
    vi.clearAllMocks();
    localStorage.clear();

    mockEmit = vi.fn();
    mockDisconnect = vi.fn();
    mockOn = vi.fn();
    
    mockSocket = {
      id: 'mock-socket-id',
      emit: mockEmit,
      on: mockOn,
      disconnect: mockDisconnect,
    };

    io.mockReturnValue(mockSocket);
    
    // Mock fetch
    global.fetch = vi.fn(() => 
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ 
            needs_analysis: null, 
            action_plan: null, 
            clarification_questions: null 
        }),
      })
    );
  });

  it('deve exibir a aba Análise imediatamente após receber o evento parcial', async () => {
    render(<Home />);
    
    const input = screen.getByPlaceholderText(/Cole o link/i);
    fireEvent.change(input, { target: { value: 'http://example.com' } });
    fireEvent.click(screen.getByText('Analisar Projeto'));

    // Espera o socket ser registrado
    await waitFor(() => {
        expect(mockOn).toHaveBeenCalledWith('progress_update', expect.any(Function));
    });

    const progressCallback = mockOn.mock.calls.find(call => call[0] === 'progress_update')[1];
    
    const analysisData = { 
        type: 'partial_result', 
        message: 'Análise pronta', 
        data: { type: 'analysis', data: { core_problem: 'Teste Problema' } } 
    };
    
    act(() => {
        progressCallback(analysisData);
    });

    await waitFor(() => {
        expect(screen.getByText('🧠 Análise')).toBeEnabled();
        expect(screen.getByText('Teste Problema')).toBeInTheDocument();
    });
    
    expect(screen.getByText('⏳ Gerando Plano...')).toBeDisabled();
  });

  it('deve exibir a aba Plano dinamicamente após a Análise', async () => {
    render(<Home />);
    
    const input = screen.getByPlaceholderText(/Cole o link/i);
    fireEvent.change(input, { target: { value: 'http://example.com' } });
    fireEvent.click(screen.getByText('Analisar Projeto'));

    await waitFor(() => {
        expect(mockOn).toHaveBeenCalledWith('progress_update', expect.any(Function));
    });

    const progressCallback = mockOn.mock.calls.find(call => call[0] === 'progress_update')[1];
    
    act(() => {
        progressCallback({ 
            type: 'partial_result', 
            message: 'Análise pronta', 
            data: { type: 'analysis', data: { core_problem: 'Teste Problema' } } 
        });
    });

    act(() => {
        progressCallback({ 
            type: 'partial_result', 
            message: 'Plano pronto', 
            data: { type: 'plan', data: { strategy: 'Estratégia Teste' } } 
        });
    });

    await waitFor(() => {
        expect(screen.getByText('📋 Plano')).toBeEnabled();
    });

    fireEvent.click(screen.getByText('📋 Plano'));
    expect(screen.getByText('Estratégia Teste')).toBeInTheDocument();
    expect(screen.getByText('⏳ Gerando Dúvidas...')).toBeDisabled();
  });

  it('deve exibir a aba Dúvidas por último', async () => {
    render(<Home />);
    
    const input = screen.getByPlaceholderText(/Cole o link/i);
    fireEvent.change(input, { target: { value: 'http://example.com' } });
    fireEvent.click(screen.getByText('Analisar Projeto'));

    await waitFor(() => {
        expect(mockOn).toHaveBeenCalledWith('progress_update', expect.any(Function));
    });

    const progressCallback = mockOn.mock.calls.find(call => call[0] === 'progress_update')[1];
    
    act(() => {
        progressCallback({ type: 'partial_result', data: { type: 'analysis', data: {} } });
    });
    
    act(() => {
        progressCallback({ type: 'partial_result', data: { type: 'plan', data: {} } });
    });
    
    act(() => {
        progressCallback({ 
            type: 'partial_result', 
            message: 'Dúvidas prontas', 
            data: { type: 'questions', data: { strategic_questions: ['Pergunta 1'] } } 
        });
    });

    await waitFor(() => {
        expect(screen.getByText('❓ Dúvidas')).toBeEnabled();
    });

    fireEvent.click(screen.getByText('❓ Dúvidas'));
    expect(screen.getByText('Pergunta 1')).toBeInTheDocument();
  });
});