-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Service requests policies
CREATE POLICY "Users can view their own requests" ON public.service_requests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Fundis can view pending requests" ON public.service_requests
  FOR SELECT USING (status = 'pending');

CREATE POLICY "Users can create requests" ON public.service_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own requests" ON public.service_requests
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Fundis can update assigned requests" ON public.service_requests
  FOR UPDATE USING (auth.uid() = fundi_id);

-- Payments policies
CREATE POLICY "Users can view payments for their requests" ON public.payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.service_requests
      WHERE id = request_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Fundis can view payments for their assigned requests" ON public.payments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.service_requests
      WHERE id = request_id AND fundi_id = auth.uid()
    )
  );

CREATE POLICY "System can insert payments" ON public.payments
  FOR INSERT WITH CHECK (true);