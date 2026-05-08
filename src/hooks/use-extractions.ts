import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import api from '@/lib/api';
import { useTemplates } from './use-templates';
import { useConversations } from './use-conversations';
import type { ExtractionListResponse, ExtractionDetail, CreateExtractionRequest, UpdateExtractionRequest, DeleteResponse } from '@/types';

export function useExtractions() {
  return useQuery({
    queryKey: ['extractions'],
    queryFn: async () => {
      const { data } = await api.get<ExtractionListResponse>('/api/extractions');
      return data;
    },
  });
}

export function useExtraction(id: string) {
  return useQuery({
    queryKey: ['extractions', id],
    queryFn: async () => {
      const { data } = await api.get<ExtractionDetail>(`/api/extractions/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateExtraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateExtractionRequest) => {
      const { data } = await api.post<ExtractionDetail>('/api/extractions', body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extractions'] });
    },
  });
}

export function useUpdateExtraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: UpdateExtractionRequest }) => {
      const { data } = await api.put<ExtractionDetail>(`/api/extractions/${id}`, body);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['extractions', data.id] });
    },
  });
}

export function useGeneratePdf() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<ExtractionDetail>(`/api/extractions/${id}/generate`);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['extractions', data.id] });
      queryClient.invalidateQueries({ queryKey: ['extractions'] });
    },
  });
}

export function useDeleteExtraction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<DeleteResponse>(`/api/extractions/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['extractions'] });
    },
  });
}

export function useExtractionsWithNames() {
  const extractionsQuery = useExtractions();
  const templatesQuery = useTemplates();
  const conversationsQuery = useConversations();

  const extractionsWithNames = useMemo(() => {
    if (!extractionsQuery.data || !templatesQuery.data || !conversationsQuery.data) {
      return [];
    }
    const templateMap = new Map(templatesQuery.data.templates.map(t => [t.id, t.name]));
    const conversationMap = new Map(conversationsQuery.data.conversations.map(c => [c.id, c.filename]));
    return extractionsQuery.data.extractions.map(e => ({
      ...e,
      template_name: templateMap.get(e.template_id) || 'Unknown',
      conversation_name: conversationMap.get(e.conversation_id) || 'Unknown',
    }));
  }, [extractionsQuery.data, templatesQuery.data, conversationsQuery.data]);

  return {
    extractions: extractionsWithNames,
    isLoading: extractionsQuery.isLoading || templatesQuery.isLoading || conversationsQuery.isLoading,
  };
}

export function downloadPdf(id: string) {
  const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  window.open(`${baseURL}/api/extractions/${id}/pdf`, '_blank');
}
