import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  return next(
    req.clone({
      credentials: 'include', // allows the browser to send cookies with a request and store cookies from the response
    }),
  );
};
