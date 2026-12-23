"""AgentForge（智铸台）新增能力测试：模板库、仪表盘统计、重命名/删除、多格式导出、扩展服务商、交接包 Mermaid。"""
import io
import json
import threading
import time
import urllib.error
import urllib.request
import zipfile

import pytest

from blueprint import providers
from blueprint.handoff import build_handoff
from blueprint.templates import list_templates
from blueprint.web.server import App, create_server

IDEA = "帮社区烘焙店回复顾客微信，查询当天面包库存并接收预订；退款与大额定制先由店主确认。"


def wait_job(job, timeout=10):
    deadline = time.time() + timeout
    while job.status == "running" and time.time() < deadline:
        time.sleep(0.02)
    return job


@pytest.fixture
def app(tmp_path):
    return App(tmp_path / "out", env_path=tmp_path / ".env", mock=True)


@pytest.fixture
def server(app):
    srv = create_server(app, port=0)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield srv, f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()
    srv.server_close()


def call(url, body=None, method=None):
    data = None if body is None else json.dumps(body).encode()
    hdrs = {"Content-Type": "application/json"} if body is not None else {}
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method or ("POST" if data is not None else "GET"))
    try:
        with urllib.request.urlopen(req, timeout=5) as res:
            return res.status, res.read(), res.headers
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read(), exc.headers


def test_templates_and_extended_providers():
    templates = list_templates()
    assert len(templates) >= 6
    assert all(t["id"] and t["name"] and t["category"] and t["idea"] for t in templates)
    assert "qwen" in providers.PROVIDER_BY_KEY
    assert "openrouter" in providers.PROVIDER_BY_KEY
    assert providers.PROVIDER_BY_KEY["qwen"]["format"] == "openai"
    assert providers.PROVIDER_BY_KEY["openrouter"]["format"] == "openai"


def test_dashboard_export_rename_delete_over_http(server, app):
    _srv, base = server

    # 1. Templates endpoint
    status, body, _ = call(base + "/api/templates")
    assert status == 200
    assert len(json.loads(body)["templates"]) >= 6

    # 2. Empty dashboard
    status, body, _ = call(base + "/api/dashboard")
    assert status == 200
    dash = json.loads(body)
    assert dash["product_count"] == 0 and dash["planned_count"] == 0

    # 3. Create product and wait for plan
    created = app.create_product({"name": "烘焙助理", "idea": IDEA})
    job = wait_job(app.jobs.get(created["job"]["id"]))
    assert job.status == "done", job.error
    slug = urllib.request.quote(created["slug"])

    # 4. Dashboard reflects created product
    dash = json.loads(call(base + "/api/dashboard")[1])
    assert dash["product_count"] == 1 and dash["planned_count"] == 1

    # 5. Export markdown / json / mermaid
    for fmt, needle in (("markdown", b"# PRD"), ("json", b'"components"'), ("mermaid", b"flowchart TD")):
        st, content, headers = call(f"{base}/api/products/{slug}/export?format={fmt}")
        assert st == 200 and needle in content
        assert "attachment" in headers["Content-Disposition"]

    st, _, _ = call(f"{base}/api/products/{slug}/export?format=invalid")
    assert st == 400

    # 6. Handoff zip includes ARCHITECTURE.mmd
    ws = app.out_root / created["slug"]
    with zipfile.ZipFile(io.BytesIO(build_handoff(ws))) as zf:
        names = zf.namelist()
        assert any(n.endswith("/ARCHITECTURE.mmd") for n in names)

    # 7. Rename product
    st, body, _ = call(f"{base}/api/products/{slug}/rename", {"name": "烘焙店智能接待员"})
    assert st == 200 and json.loads(body)["name"] == "烘焙店智能接待员"
    detail = json.loads(call(f"{base}/api/products/{slug}")[1])
    assert detail["name"] == "烘焙店智能接待员"
    assert "flowchart TD" in detail["plan"]["mermaid"]

    # 8. Delete product via DELETE & reject traversal
    st, _, _ = call(f"{base}/api/products/..%2Fetc", method="DELETE")
    assert st == 404
    st, body, _ = call(f"{base}/api/products/{slug}", method="DELETE")
    assert st == 200 and json.loads(body)["ok"] is True
    assert not ws.exists()
