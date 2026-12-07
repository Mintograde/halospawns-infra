function handler(event) {
  var response = event.response;
  var headers = response.headers;
  Object.keys(headers).forEach(function (name) {
    if (name.indexOf('x-amz-meta-') === 0) delete headers[name];
  });

  // Intake stores each sanitized filename after its upload UUID.
  var match = /\/[a-f0-9-]{36}-([a-z0-9._-]+\.h1film)$/i.exec(event.request.uri);
  var filename = match ? match[1] : 'game.h1film';
  headers['content-disposition'] = { value: 'attachment; filename="' + filename + '"' };
  headers['content-type'] = { value: 'application/x-h1film' };
  headers['cache-control'] = { value: 'private, no-store' };
  return response;
}
