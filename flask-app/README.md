# Example Flask + TLS app
This folder contains an example Flask + TLS App.

## Prerequisites
1. Python (https://python.org/)
2. openssl tools

    a. Generally available on \*nix/macOS

    b. https://github.com/openssl/openssl/wiki/Binaries
3. curl
4. jq (optional)

## Getting Started
1. Create the private key
```sh
$ openssl ecparam -out certs/server.key -name prime256v1 -genkey

```

2. Create the certificate signing request
```sh
$ openssl req -new -key certs/server.key -out certs/server.csr
You are about to be asked to enter information that will be incorporated
into your certificate request.
What you are about to enter is what is called a Distinguished Name or a DN.
There are quite a few fields but you can leave some blank
For some fields there will be a default value,
If you enter '.', the field will be left blank.
-----
Country Name (2 letter code) [AU]:US
State or Province Name (full name) [Some-State]:North Carolina
Locality Name (eg, city) []:Wilmington
Organization Name (eg, company) [Internet Widgits Pty Ltd]:Essential Personnel, Inc.
Organizational Unit Name (eg, section) []:Engineering
Common Name (e.g. server FQDN or YOUR name) []:localhost
Email Address []:

Please enter the following 'extra' attributes
to be sent with your certificate request
A challenge password []:
An optional company name []:

```

3. Issue a self-signed certificate
```sh
$ openssl x509 -req -days 365 -in certs/server.csr -signkey certs/server.key -out certs/server.crt
Certificate request self-signature ok
subject=C=US, ST=North Carolina, L=Wilmington, O=Essential Personnel, Inc., OU=Engineering, CN=localhost, emailAddress=christopher@essper.com

```

4. Run the server
```sh
$ python -m venv venv && source venv/bin/activate
$ pip install --upgrade pip && pip install -r requirements.txt
$ python app.py
 * Serving Flask app 'app'
 * Debug mode: off
WARNING: This is a development server. Do not use it in a production deployment. Use a production WSGI server instead.
 * Running on https://127.0.0.1:8443
Press CTRL+C to quit

```

5. Check the HTTPS server
```sh
$ curl -X GET https://localhost:8443
curl: (60) SSL certificate problem: self signed certificate
More details here: https://curl.se/docs/sslcerts.html

curl failed to verify the legitimacy of the server and therefore could not
establish a secure connection to it. To learn more about this situation and
how to fix it, please visit the web page mentioned above.

```

6. Ask curl to trust our certificate
```sh
$ SSL_CERT_FILE=certs/server.crt curl -X GET https://localhost:8443
Hello, World!

```

## Troubleshooting
1. Inspect the certificate seen by curl
```sh
$ curl --insecure -vvI https://localhost:8443
* Host localhost:8443 was resolved.
* IPv6: ::1
* IPv4: 127.0.0.1
*   Trying [::1]:8443...
* connect to ::1 port 5000 from ::1 port 50498 failed: Connection refused
*   Trying 127.0.0.1:8443...
* Connected to localhost (127.0.0.1) port 5000
* ALPN: curl offers h2,http/1.1
* (304) (OUT), TLS handshake, Client hello (1):
* (304) (IN), TLS handshake, Server hello (2):
* (304) (IN), TLS handshake, Unknown (8):
* (304) (IN), TLS handshake, Certificate (11):
* (304) (IN), TLS handshake, CERT verify (15):
* (304) (IN), TLS handshake, Finished (20):
* (304) (OUT), TLS handshake, Finished (20):
* SSL connection using TLSv1.3 / AEAD-AES256-GCM-SHA384 / [blank] / UNDEF
* ALPN: server did not agree on a protocol. Uses default.
* Server certificate:
*  subject: C=US; ST=North Carolina; L=Wilmington; O=Essential Personnel, Inc.; OU=Engineering; CN=localhost; emailAddress=christopher@essper.com
*  start date: Oct 18 01:14:53 2025 GMT
*  expire date: Oct 18 01:14:53 2026 GMT
*  issuer: C=US; ST=North Carolina; L=Wilmington; O=Essential Personnel, Inc.; OU=Engineering; CN=localhost; emailAddress=christopher@essper.com
*  SSL certificate verify result: self signed certificate (18), continuing anyway.
* using HTTP/1.x
> HEAD / HTTP/1.1
> Host: localhost:8443
> User-Agent: curl/8.7.1
> Accept: */*
> 
* Request completely sent off
< HTTP/1.1 200 OK
HTTP/1.1 200 OK
< Server: Werkzeug/3.1.3 Python/3.13.9
Server: Werkzeug/3.1.3 Python/3.13.9
< Date: Tue, 18 Oct 2025 01:33:44 GMT
Date: Tue, 18 Oct 2025 01:33:44 GMT
< Content-Type: text/html; charset=utf-8
Content-Type: text/html; charset=utf-8
< Content-Length: 13
Content-Length: 13
< Connection: close
Connection: close
< 

* Closing connection
```

2. Inspect the remote certificate with openssl
```sh
$ openssl s_client -connect localhost:8443 </dev/null 2>/dev/null | openssl x509 -text -noout
Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            0c:b9:25:94:23:a7:fa:a5:95:9e:dc:00:ef:9c:60:ae:98:ab:dd:3d
        Signature Algorithm: ecdsa-with-SHA256
        Issuer: C=US, ST=North Carolina, L=Wilmington, O=Essential Personnel, Inc., OU=Engineering, CN=localhost, emailAddress=christopher@essper.com
        Validity
            Not Before: Oct 18 01:14:53 2025 GMT
            Not After : Oct 18 01:14:53 2026 GMT
        Subject: C=US, ST=North Carolina, L=Wilmington, O=Essential Personnel, Inc., OU=Engineering, CN=localhost, emailAddress=christopher@essper.com
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (256 bit)
                pub:
                    04:52:28:58:40:7f:f4:ad:f4:11:a9:08:de:3f:43:
                    36:34:ce:1a:e9:b5:b0:62:f5:e1:ac:ba:50:b7:4d:
                    b8:8c:10:7e:ab:eb:64:46:c7:40:9a:1c:55:3d:23:
                    cf:0b:62:c7:78:af:92:21:7a:f7:dc:e6:6e:43:a6:
                    65:69:25:8b:d6
                ASN1 OID: prime256v1
                NIST CURVE: P-256
        X509v3 extensions:
            X509v3 Subject Key Identifier:
                91:5B:7F:3B:E3:F6:21:9B:64:66:18:61:7A:8E:06:69:BD:68:9F:18
    Signature Algorithm: ecdsa-with-SHA256
    Signature Value:
        30:45:02:20:3b:f9:1a:bb:00:51:90:d1:9b:12:60:7d:11:c1:
        48:18:4d:9f:6a:d3:a8:08:35:3c:8a:38:68:ce:c2:eb:ae:e0:
        02:21:00:91:08:da:42:f1:93:74:91:b5:cc:4a:8e:a6:7a:4f:
        e1:09:b2:3c:65:f5:d1:fc:e8:65:78:2e:49:b5:d4:cf:16

```

3. Inspect the generated certificate file
```sh
$ openssl x509 -in certs/server.crt -text -noout
Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            0c:b9:25:94:23:a7:fa:a5:95:9e:dc:00:ef:9c:60:ae:98:ab:dd:3d
        Signature Algorithm: ecdsa-with-SHA256
        Issuer: C=US, ST=North Carolina, L=Wilmington, O=Essential Personnel, Inc., OU=Engineering, CN=localhost, emailAddress=christopher@essper.com
        Validity
            Not Before: Oct 18 01:14:53 2025 GMT
            Not After : Oct 18 01:14:53 2026 GMT
        Subject: C=US, ST=North Carolina, L=Wilmington, O=Essential Personnel, Inc., OU=Engineering, CN=localhost, emailAddress=christopher@essper.com
        Subject Public Key Info:
            Public Key Algorithm: id-ecPublicKey
                Public-Key: (256 bit)
                pub:
                    04:52:28:58:40:7f:f4:ad:f4:11:a9:08:de:3f:43:
                    36:34:ce:1a:e9:b5:b0:62:f5:e1:ac:ba:50:b7:4d:
                    b8:8c:10:7e:ab:eb:64:46:c7:40:9a:1c:55:3d:23:
                    cf:0b:62:c7:78:af:92:21:7a:f7:dc:e6:6e:43:a6:
                    65:69:25:8b:d6
                ASN1 OID: prime256v1
                NIST CURVE: P-256
        X509v3 extensions:
            X509v3 Subject Key Identifier:
                91:5B:7F:3B:E3:F6:21:9B:64:66:18:61:7A:8E:06:69:BD:68:9F:18
    Signature Algorithm: ecdsa-with-SHA256
    Signature Value:
        30:45:02:20:3b:f9:1a:bb:00:51:90:d1:9b:12:60:7d:11:c1:
        48:18:4d:9f:6a:d3:a8:08:35:3c:8a:38:68:ce:c2:eb:ae:e0:
        02:21:00:91:08:da:42:f1:93:74:91:b5:cc:4a:8e:a6:7a:4f:
        e1:09:b2:3c:65:f5:d1:fc:e8:65:78:2e:49:b5:d4:cf:16

```
