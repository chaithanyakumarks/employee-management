import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { map, Observable } from 'rxjs'

interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

@Injectable()
export class ApiEnvelopeInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  
  intercept(
    context: ExecutionContext, 
    next: CallHandler<T>
  ): Observable<ApiResponse<T>> {

    const response = context.switchToHttp().getResponse()

    return next.handle().pipe(map(data => {
      return {
        statusCode: response.statusCode,
        message: 'Success',
        data: data
      }
    }))
  }
}
