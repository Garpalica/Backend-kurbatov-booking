import time


class LogTimeRequestsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start_time = time.time()

        response = self.get_response(request)

        duration = (time.time() - start_time) * 1000
        print(
            f'{request.method} {request.path} {response.status_code} {duration:.1f}ms',
            flush=True,
        )

        return response