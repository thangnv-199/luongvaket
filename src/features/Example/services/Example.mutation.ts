import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createExample, deleteExample, getExampleListKey } from './Example.api';

/**
 * @mutation
 * @description Tạo mới ví dụ, thành công thì làm mới danh sách
 */
export const useCreateExample = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createExample,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [getExampleListKey] });
    },
  });
};

/**
 * @mutation
 * @description Xoá ví dụ
 */
export const useDeleteExample = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteExample,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [getExampleListKey] });
    },
  });
};
