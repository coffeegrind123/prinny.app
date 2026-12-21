const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/matrix-sdk-crypto-wasm-V2rOGVkt.js","assets/index-Clji8pII.js","assets/index-BlSouvv2.css"])))=>i.map(i=>d[i]);
import { B as e, Bt as t, Ct as n, Mt as r, R as i, Rt as a, Vt as o, _t as s, gt as c, ht as l, mt as u, vt as d, wt as f, z as p, zt as m, __tla as __tla_0 } from "./index-Clji8pII.js";
import { M as h, d as g, j as _ } from "./matrix-sdk-crypto-wasm-V2rOGVkt.js";
let x, S, b, v, C, w, T, E;
let __tla = Promise.all([
    (()=>{
        try {
            return __tla_0;
        } catch  {}
    })()
]).then(async ()=>{
    v = function(e) {
        return e.Protocols = `m.login.protocols`, e.Protocol = `m.login.protocol`, e.Failure = `m.login.failure`, e.Success = `m.login.success`, e.Secrets = `m.login.secrets`, e.ProtocolAccepted = `m.login.protocol_accepted`, e.Declined = `m.login.declined`, e;
    }({});
    function y(e) {
        return e.protocol === `device_authorization_grant`;
    }
    b = class {
        get checkCode() {
            return this.channel?.getCheckCode();
        }
        constructor(e, n, r, i){
            t(this, `ourIntent`, void 0), t(this, `_code`, void 0), t(this, `expectingNewDeviceId`, void 0), t(this, `metadata`, void 0), t(this, `grantInProgress`, void 0), this.channel = e, this.didScanCode = n, this.client = r, this.onFailure = i, this.ourIntent = r ? h.Reciprocate : h.Login;
        }
        get code() {
            return this._code;
        }
        async generateCode() {
            this._code || (this.ourIntent === h.Reciprocate && this.client ? this._code = await this.channel.generateCode(this.ourIntent, this.client.getDomain()) : this.ourIntent === h.Login && (this._code = await this.channel.generateCode(this.ourIntent)));
        }
        get isExistingDevice() {
            return this.ourIntent === h.Reciprocate;
        }
        get isNewDevice() {
            return !this.isExistingDevice;
        }
        async negotiateProtocols() {
            if (r.info(`negotiateProtocols(isNewDevice=${this.isNewDevice} didScanCode=${this.didScanCode})`), await this.channel.connect(), this.didScanCode) {
                if (!this.isNewDevice) {
                    let t;
                    try {
                        t = await this.client.getAuthMetadata();
                    } catch (e) {
                        r.error(`Failed to discover OAuth2 metadata`, e);
                    }
                    if (t?.grant_types_supported.includes(d.DeviceAuthorization)) await this.send({
                        type: v.Protocols,
                        protocols: [
                            `device_authorization_grant`
                        ],
                        homeserver: this.client.getDomain()
                    });
                    else throw await this.send({
                        type: v.Failure,
                        reason: e.UnsupportedProtocol
                    }), new i(`Device code grant unsupported`, e.UnsupportedProtocol);
                }
            } else if (this.isNewDevice) {
                r.info(`Waiting for protocols message`);
                let t = await this.receive();
                if (t?.type === v.Failure) throw new i(`Failed`, t.reason);
                if (t?.type !== v.Protocols) throw await this.send({
                    type: v.Failure,
                    reason: e.UnexpectedMessageReceived
                }), new i(`Unexpected message received`, e.UnexpectedMessageReceived);
                return {
                    serverName: t.homeserver
                };
            }
            return {};
        }
        async deviceAuthorizationGrant(t) {
            if (this.isNewDevice) {
                if (!t) throw Error(`Input must be provided for new device`);
                let { metadata: e, clientId: n, deviceId: r } = t, i = l(r), a = await c({
                    clientId: n,
                    scope: i,
                    metadata: e
                });
                this.metadata = e, this.grantInProgress = a;
                let o = {
                    type: v.Protocol,
                    protocol: `device_authorization_grant`,
                    device_id: r,
                    device_authorization_grant: {
                        verification_uri: a.verification_uri,
                        verification_uri_complete: a.verification_uri_complete
                    }
                };
                return await this.send(o), {
                    verificationUri: a.verification_uri_complete ?? a.verification_uri,
                    userCode: a.user_code
                };
            }
            {
                r.info(`Waiting for protocol message`);
                let t = await this.receive();
                if (t?.type === v.Failure) throw new i(`Failed`, t.reason);
                if (t?.type !== v.Protocol) throw await this.send({
                    type: v.Failure,
                    reason: e.UnexpectedMessageReceived
                }), new i(`Unexpected message received`, e.UnexpectedMessageReceived);
                if (y(t)) {
                    let { device_authorization_grant: r, device_id: a } = t, { verification_uri: o, verification_uri_complete: s } = r, c = !0;
                    try {
                        await this.client?.getDevice(a);
                    } catch (e) {
                        e instanceof n && e.httpStatus === 404 && (c = !1);
                    }
                    if (c) throw await this.send({
                        type: v.Failure,
                        reason: e.DeviceAlreadyExists
                    }), new i(`Specified device ID already exists`, e.DeviceAlreadyExists);
                    return this.expectingNewDeviceId = a, {
                        verificationUri: s ?? o
                    };
                }
                throw await this.send({
                    type: v.Failure,
                    reason: e.UnsupportedProtocol
                }), new i(`Received a request for an unsupported protocol`, e.UnsupportedProtocol);
            }
        }
        async completeLoginOnNewDevice({ clientId: t }) {
            if (!this.isNewDevice || !this.grantInProgress || !this.metadata) throw Error(`Can only complete login on new device`);
            r.info(`Waiting for protocol accepted message`);
            let n = await this.receive();
            if (!n) throw new i(`No response from existing device`, e.UnexpectedMessageReceived);
            if (n.type === v.Failure) throw new i(`Failed`, n.reason);
            if (n.type !== v.ProtocolAccepted) throw new i(`Unexpected message received`, e.UnexpectedMessageReceived);
            let a = await s({
                session: this.grantInProgress,
                metadata: this.metadata,
                clientId: t
            });
            if (!a) throw new i(`No response from device authorization endpoint`, p.Unknown);
            if (`error` in a) {
                let t = e.UnexpectedMessageReceived;
                throw a.error === `expired_token` ? t = e.AuthorizationExpired : a.error === `access_denied` && (t = e.UserCancelled), await this.send({
                    type: v.Failure,
                    reason: t
                }), new i(`Rejection from device authorization endpoint`, t);
            }
            return a;
        }
        async shareSecrets() {
            if (this.isNewDevice) {
                await this.send({
                    type: v.Success
                }), r.info(`Waiting for secrets message`);
                let t = await this.receive();
                if (t?.type === v.Failure) throw new i(`Failed`, t.reason);
                if (t?.type !== v.Secrets) throw await this.send({
                    type: v.Failure,
                    reason: e.UnexpectedMessageReceived
                }), new i(`Unexpected message received`, e.UnexpectedMessageReceived);
                return {
                    secrets: t
                };
            }
            {
                if (!this.expectingNewDeviceId) throw Error(`No new device ID expected`);
                await this.send({
                    type: v.ProtocolAccepted
                }), r.info(`Waiting for outcome message`);
                let t = await this.receive();
                if (t?.type === v.Failure) throw new i(`Failed`, t.reason);
                if (t?.type === v.Declined) throw new i(`User declined`, p.UserDeclined);
                if (t?.type !== v.Success) throw await this.send({
                    type: v.Failure,
                    reason: e.UnexpectedMessageReceived
                }), new i(`Unexpected message`, e.UnexpectedMessageReceived);
                let o = Date.now() + 1e4;
                do {
                    try {
                        if (await this.client?.getDevice(this.expectingNewDeviceId)) {
                            let t = await this.client.getCrypto().exportSecretsBundle();
                            if (this.channel.cancelled) throw new i(`User cancelled`, e.UserCancelled);
                            return await this.send(m({
                                type: v.Secrets
                            }, t)), {
                                secrets: t
                            };
                        }
                    } catch (e) {
                        if (!(e instanceof n && e.httpStatus === 404)) throw e;
                    }
                    await a(1e3);
                }while (Date.now() < o);
                throw await this.send({
                    type: v.Failure,
                    reason: e.DeviceNotFound
                }), new i(`New device not found`, e.DeviceNotFound);
            }
        }
        async receive() {
            return await this.channel.secureReceive();
        }
        async send(e) {
            await this.channel.secureSend(e);
        }
        async declineLoginOnExistingDevice() {
            if (!this.isExistingDevice) throw Error(`Can only decline login on existing device`);
            await this.send({
                type: v.Failure,
                reason: e.UserCancelled
            });
        }
        async cancel(e) {
            this.onFailure?.(e), await this.channel.cancel(e);
        }
        async close() {
            await this.channel.close();
        }
    };
    x = class {
        constructor({ fetchFn: e, onFailure: n, url: r, client: i, fallbackRzServer: a }){
            t(this, `url`, void 0), t(this, `client`, void 0), t(this, `fallbackRzServer`, void 0), t(this, `fetchFn`, void 0), t(this, `onFailure`, void 0), t(this, `etag`, void 0), t(this, `expiresAt`, void 0), t(this, `expiresTimer`, void 0), t(this, `_cancelled`, !1), t(this, `_ready`, !1), this.fetchFn = e, this.onFailure = n, this.client = i, this.fallbackRzServer = a, this.url = r;
        }
        get ready() {
            return this._ready;
        }
        get cancelled() {
            return this._cancelled;
        }
        fetch(e, t) {
            return this.fetchFn ? this.fetchFn(e, t) : globalThis.fetch(e, t);
        }
        async getPostEndpoint() {
            if (this.client) try {
                if (await this.client.doesServerSupportUnstableFeature(`org.matrix.msc4108`)) return this.client.http.getUrl(`/org.matrix.msc4108/rendezvous`, void 0, u.Unstable).toString();
            } catch (e) {
                r.warn(`Failed to get unstable features`, e);
            }
            return this.fallbackRzServer;
        }
        async send(e) {
            if (this._cancelled) return;
            let t = this.url ? f.Put : f.Post, n = this.url ?? await this.getPostEndpoint();
            if (!n) throw Error(`Invalid rendezvous URI`);
            let i = {
                "content-type": `text/plain`
            };
            !this.etag && this.url && await this.receive(), this.etag && (i[`if-match`] = this.etag), r.info(`=> ${t} ${n} with ${e} if-match: ${this.etag}`);
            let a = await this.fetch(n, {
                method: t,
                headers: i,
                body: e,
                redirect: `follow`
            });
            if (a.status === 404) return this.cancel(p.Unknown);
            if (this.etag = a.headers.get(`etag`) ?? void 0, r.info(`Received etag: ${this.etag}`), t === f.Post) {
                let e = a.headers.get(`expires`);
                e && (this.expiresTimer &&= (clearTimeout(this.expiresTimer), void 0), this.expiresAt = new Date(e), this.expiresTimer = setTimeout(()=>{
                    this.expiresTimer = void 0, this.cancel(p.Expired);
                }, this.expiresAt.getTime() - Date.now()));
                let t = await a.json();
                if (typeof t.url != `string`) throw Error(`No rendezvous URL given`);
                this.url = t.url, this._ready = !0;
            }
        }
        async receive() {
            if (!this.url) throw Error(`Rendezvous not set up`);
            for(;;){
                if (this._cancelled) return;
                let e = {};
                this.etag && (e[`if-none-match`] = this.etag), r.info(`=> GET ${this.url} if-none-match: ${this.etag}`);
                let t = await this.fetch(this.url, {
                    method: f.Get,
                    headers: e
                });
                if (t.status === 404) {
                    await this.cancel(p.Unknown);
                    return;
                }
                let n = t.headers.get(`etag`) ?? void 0;
                if (t.headers.get(`content-type`) !== `text/plain`) this.etag = n;
                else if (t.status === 200) {
                    if (!n) {
                        await this.cancel(p.ETagMissing);
                        return;
                    }
                    this.etag = n;
                    let e = await t.text();
                    return r.info(`Received: ${e} with etag ${this.etag}`), e;
                }
                await a(1e3);
            }
        }
        async cancel(t) {
            this._cancelled || (this.expiresTimer &&= (clearTimeout(this.expiresTimer), void 0), t === p.Unknown && this.expiresAt && this.expiresAt.getTime() < Date.now() && (t = p.Expired), this._cancelled = !0, this._ready = !1, this.onFailure?.(t), (t === p.UserDeclined || t === e.UserCancelled) && await this.close());
        }
        async close() {
            if (this.expiresTimer &&= (clearTimeout(this.expiresTimer), void 0), this.url) try {
                let e = f.Delete;
                r.info(`=> ${e} ${this.url}`), await this.fetch(this.url, {
                    method: e
                });
            } catch (e) {
                r.warn(e);
            }
        }
    };
    S = class {
        constructor(e, n, r){
            t(this, `secureChannel`, void 0), t(this, `establishedChannel`, void 0), t(this, `connected`, !1), this.rendezvousSession = e, this.theirPublicKey = n, this.onFailure = r, this.secureChannel = new g;
        }
        async generateCode(e, t) {
            let { url: n } = this.rendezvousSession;
            if (!n) throw Error(`No rendezvous session URL`);
            return new _(this.secureChannel.public_key(), n, e === h.Reciprocate ? t : void 0).toBytes();
        }
        getCheckCode() {
            let e = this.establishedChannel?.check_code();
            if (e) return Array.from(e.as_bytes()).map((e)=>`${e % 10}`).join(``);
        }
        async connect() {
            if (this.connected) throw Error(`Channel already connected`);
            if (this.theirPublicKey) {
                let t = this.secureChannel.establish_outbound_channel(this.theirPublicKey, `MATRIX_QR_CODE_LOGIN_INITIATE`);
                this.establishedChannel = t.channel, r.info(`Sending LoginInitiateMessage`), await this.rendezvousSession.send(t.initial_message);
                {
                    r.info(`Waiting for LoginOkMessage`);
                    let t = await this.rendezvousSession.receive();
                    if (!t) throw new i(`No response from other device`, e.UnexpectedMessageReceived);
                    if (await this.decrypt(t) !== `MATRIX_QR_CODE_LOGIN_OK`) throw new i(`Invalid response from other device`, p.InsecureChannelDetected);
                }
            } else {
                r.info(`Waiting for LoginInitiateMessage`);
                let t = await this.rendezvousSession.receive();
                if (!t) throw new i(`No response from other device`, e.UnexpectedMessageReceived);
                let { channel: n, message: a } = this.secureChannel.establish_inbound_channel(t);
                if (this.establishedChannel = n, a !== `MATRIX_QR_CODE_LOGIN_INITIATE`) throw new i(`Invalid response from other device`, p.InsecureChannelDetected);
                r.info(`LoginInitiateMessage received`), r.info(`Sending LoginOkMessage`);
                let o = await this.encrypt(`MATRIX_QR_CODE_LOGIN_OK`);
                await this.rendezvousSession.send(o);
            }
            this.connected = !0;
        }
        async decrypt(e) {
            if (!this.establishedChannel) throw Error(`Channel closed`);
            return this.establishedChannel.decrypt(e);
        }
        async encrypt(e) {
            if (!this.establishedChannel) throw Error(`Channel closed`);
            return this.establishedChannel.encrypt(e);
        }
        async secureSend(e) {
            if (!this.connected) throw Error(`Channel closed`);
            let t = JSON.stringify(e);
            r.debug(`=> {"type": ${JSON.stringify(e.type)}, ...}`), await this.rendezvousSession.send(await this.encrypt(t));
        }
        async secureReceive() {
            if (!this.establishedChannel) throw Error(`Channel closed`);
            let e = await this.rendezvousSession.receive();
            if (!e) return;
            let t = await this.decrypt(e), n = JSON.parse(t);
            return r.debug(`<= {"type": ${JSON.stringify(n.type)}, ...}`), n;
        }
        async close() {
            await this.rendezvousSession.close();
        }
        async cancel(t) {
            try {
                await this.rendezvousSession.cancel(t), this.onFailure?.(t);
            } finally{
                t !== p.UserDeclined && t !== e.UserCancelled && await this.close();
            }
        }
        get cancelled() {
            return this.rendezvousSession.cancelled;
        }
    };
    C = function(e) {
        return e.LOGIN_ON_NEW_DEVICE = `login.start`, e.RECIPROCATE_LOGIN_ON_EXISTING_DEVICE = `login.reciprocate`, e;
    }({});
    w = async function(e) {
        let t;
        try {
            t = await e.getAuthMetadata();
        } catch (e) {
            return r.warn(`Failed to fetch auth metadata, assuming sign-in with QR is unavailable`, e), !1;
        }
        return t.grant_types_supported.includes(d.DeviceAuthorization) ? e.doesServerSupportUnstableFeature(`org.matrix.msc4108`) : !1;
    };
    T = async function(e, t, n) {
        return D(C.RECIPROCATE_LOGIN_ON_EXISTING_DEVICE, e, t, n);
    };
    E = async function(e, t, n) {
        return await (await o(()=>import(`./matrix-sdk-crypto-wasm-V2rOGVkt.js`).then(async (m)=>{
                await m.__tla;
                return m;
            }).then((e)=>e.n), __vite__mapDeps([0,1,2]))).initAsync(), D(C.LOGIN_ON_NEW_DEVICE, e, t, n);
    };
    async function D(t, n, r, i) {
        let a = new x({
            onFailure: r,
            client: n
        }), o = new S(a, void 0, r), s = new b(o, !1, t === C.LOGIN_ON_NEW_DEVICE ? void 0 : n, r);
        return i.aborted || (i.onabort = ()=>{
            a.onFailure = void 0, o.onFailure = void 0, s.onFailure = void 0, s.cancel(e.UserCancelled);
        }, await a.send(``), i.aborted || await s.generateCode()), s;
    }
});
export { p as ClientRendezvousFailureReason, e as MSC4108FailureReason, x as MSC4108RendezvousSession, S as MSC4108SecureChannel, b as MSC4108SignInWithQR, v as PayloadType, i as RendezvousError, C as RendezvousIntent, w as isSignInWithQRAvailable, T as linkNewDeviceByGeneratingQR, E as signInByGeneratingQR, __tla };
