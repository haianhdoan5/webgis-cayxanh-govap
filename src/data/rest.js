export async function requestJson(url, params = {}, { post = false, signal } = {}) {
  const body = new URLSearchParams({ f: 'json', ...params });
  const timeout = AbortSignal.timeout(20000);
  const response = await fetch(post ? url : `${url}?${body}`, {
    method: post ? 'POST' : 'GET',
    ...(post ? { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body } : {}),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  const data = await response.json();
  if (!response.ok || data.error) {
    const error = new Error(data.error?.message || `Lỗi kết nối (${response.status})`);
    error.code = data.error?.code || response.status;
    throw error;
  }
  return data;
}

export function serviceError(error) {
  if ([498, 499].includes(error.code))
    return 'Dữ liệu chưa được chia sẻ công khai hoặc phiên đã hết hạn. Hãy đăng nhập, hoặc nhờ quản trị viên cấu hình nguồn dữ liệu chỉ đọc cho người dân.';
  return `Không tải được dữ liệu: ${error.message}. Bạn có thể thử tải lại.`;
}
