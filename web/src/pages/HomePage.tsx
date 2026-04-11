import { Link } from 'react-router-dom'
import './HomePage.css'

export function HomePage() {
  return (
    <div className="home">
      <h1 className="home__title">教学大屏遥控</h1>
      <p className="home__desc">请选择端：大屏用于教室投影，手机端用于老师遥控。</p>
      <nav className="home__nav">
        <Link className="home__link home__link--display" to="/display">
          打开大屏端
        </Link>
        <Link className="home__link home__link--remote" to="/remote">
          打开手机遥控
        </Link>
      </nav>
      <p className="home__tip">
        已配置 <code className="home__code">VITE_RELAY_WS</code> 时：先在本机运行中继（
        <code className="home__code">cd server &amp;&amp; npm run dev</code>
        ），再打开大屏；用手机访问电脑局域网 IP 的同一前端端口，使用大屏复制的遥控链接。
      </p>
      <p className="home__tip home__tip--muted">
        未配置中继时：两页同开仍可用浏览器通道同步；计时仅由一个标签页驱动。
      </p>
    </div>
  )
}
