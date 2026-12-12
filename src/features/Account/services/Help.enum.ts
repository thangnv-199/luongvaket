import { SCREENS_NAME } from 'src/constants';
import { ELOAI_TAI_SAN } from 'src/features/Investment/services/Investment.enum';
import type { INhomCauHoi, IPhienBan } from './Help.type';

/**
 * Câu hỏi thường gặp (màn Trợ giúp). Số liệu trong câu trả lời phải khớp hằng số tính toán
 * (Tax.enum.ts, SocialInsurance.enum.ts): luật đổi thì sửa cả ở đây
 */
export const CAU_HOI_THUONG_GAP: INhomCauHoi[] = [
  {
    tieuDe: 'Lương & thuế',
    dsCauHoi: [
      {
        id: 'luong-dong-bhxh',
        cauHoi: 'Lương đóng BHXH khác lương gross thế nào?',
        traLoi:
          'Lương gross là tổng lương trên hợp đồng, trước khi trừ bảo hiểm và thuế. Lương đóng BHXH là mức công ty khai với cơ quan BHXH để tính tiền đóng, nhiều công ty khai thấp hơn gross. Đóng thấp thì lương thực nhận cao hơn một chút, nhưng lương hưu, trợ cấp thai sản, ốm đau, thất nghiệp đều tính trên mức đóng nên sẽ thấp hơn. Mức đóng tối đa là 20 lần lương cơ sở (BHXH, BHYT) và 20 lần lương tối thiểu vùng (BHTN).',
        lienKet: { nhan: 'Thử ở máy tính lương', manHinh: SCREENS_NAME.SALARY_CALCULATOR },
      },
      {
        id: 'chi-nhap-net',
        cauHoi: 'Vì sao app chỉ cho nhập lương thực nhận?',
        traLoi:
          'Lương thực nhận là con số bạn chắc chắn biết (xem trên sao kê ngân hàng). Khi cần lương gross, ví dụ để kiểm tra mức đóng BHXH, app tính ngược từ lương thực nhận, mức đóng BHXH và số người phụ thuộc của từng tháng. Kết quả là ước tính, có thể lệch nếu có phụ cấp không chịu thuế hoặc khoản khấu trừ khác.',
      },
      {
        id: 'nguoi-phu-thuoc',
        cauHoi: 'Người phụ thuộc được giảm trừ thế nào?',
        traLoi:
          'Từ năm 2026, bản thân được giảm trừ 15,5 triệu đồng/tháng, mỗi người phụ thuộc 6,2 triệu đồng/tháng (trước đó là 11 triệu và 4,4 triệu). App lưu tháng bắt đầu và kết thúc giảm trừ của từng người, nên số người phụ thuộc được tính riêng cho từng tháng: con sinh tháng 6 chỉ được tính từ tháng 6.',
        lienKet: { nhan: 'Mở danh sách người phụ thuộc', manHinh: SCREENS_NAME.DEPENDENT_LIST },
      },
      {
        id: 'vung-luong',
        cauHoi: 'Vùng lương tối thiểu dùng để làm gì?',
        traLoi:
          'Mỗi địa bàn thuộc 1 trong 4 vùng, mỗi vùng có mức lương tối thiểu riêng. App dùng vùng của nơi làm việc để kiểm tra mức đóng BHXH có thấp hơn lương tối thiểu không, tính mức trần đóng BHTN và trần trợ cấp thất nghiệp. Nơi làm việc chưa chọn vùng thì dùng vùng chung ở tab Tài khoản › Tính toán.',
      },
    ],
  },
  {
    tieuDe: 'Bảo hiểm xã hội',
    dsCauHoi: [
      {
        id: 'dong-thap',
        cauHoi: 'Thế nào là đóng BHXH thấp?',
        traLoi:
          'Lương đóng BHXH không được thấp hơn lương tối thiểu vùng: app báo "cần xử lý" khi gặp trường hợp này. Ngoài ra, khi mức đóng dưới 70% lương gross ước tính (đã áp mức trần), app nhắc "nên kiểm tra" kèm số tiền bảo hiểm chênh lệch mỗi tháng. Vấn đề nào đã kiểm tra rồi thì có thể đánh dấu bỏ qua.',
        lienKet: {
          nhan: 'Mở kiểm tra quyền lợi BHXH',
          manHinh: SCREENS_NAME.SOCIAL_INSURANCE,
          params: { tab: 'kiemTra' },
        },
      },
      {
        id: 'luong-huu',
        cauHoi: 'Ước tính lương hưu được tính thế nào?',
        traLoi:
          'Lương hưu = tỷ lệ hưởng × bình quân tiền lương đóng BHXH. Tỷ lệ hưởng là 45% khi đóng đủ 20 năm (nam) hoặc 15 năm (nữ), mỗi năm thêm được 2%, tối đa 75%; nam đóng từ 15 đến dưới 20 năm được 40% cho 15 năm, mỗi năm thêm 1%. Bình quân tính từ các mức đóng bạn đã nhập, nhân hệ số trượt giá từng năm. Đây chỉ là ước tính, số chính thức do cơ quan BHXH tính khi bạn nghỉ hưu.',
        lienKet: { nhan: 'Mở ước tính lương hưu', manHinh: SCREENS_NAME.PENSION_ESTIMATE },
      },
    ],
  },
  {
    tieuDe: 'Đầu tư vàng, bạc, tiền số',
    dsCauHoi: [
      {
        id: 'chon-danh-muc',
        cauHoi: 'Sao tab Đầu tư không hiện đủ vàng, bạc, tiền số?',
        traLoi:
          'Tab Đầu tư chỉ hiện các danh mục bạn chọn. Bấm nút điều chỉnh ở góc trên hoặc "Thêm danh mục" ở cuối tab để bật/tắt từng danh mục. Danh mục đã có giao dịch luôn được hiện; muốn ẩn thì xoá hết giao dịch của danh mục đó trước. Danh mục đang ẩn không tự lấy giá. Muốn đổi thứ tự (vd. đưa tiền số lên đầu), bấm mũi tên lên/xuống cạnh từng danh mục ở cùng chỗ đó.',
      },
      {
        id: 'gia-vang-nguon',
        cauHoi: 'Giá vàng lấy từ đâu?',
        traLoi:
          'App lấy bảng giá vàng PNJ (khu vực TP.HCM) khi bạn mở tab Đầu tư, giá cũ hơn 5 phút thì tự lấy lại, kéo xuống để lấy ngay. Đây là giá tham khảo, mỗi tiệm và mỗi khu vực có thể khác. Mất mạng vẫn hiện giá lấy được lần gần nhất. Loại "Vàng khác" (tiệm nhỏ, vàng không có trong bảng giá) thì bạn tự nhập giá.',
      },
      {
        id: 'gia-bac-nguon',
        cauHoi: 'Giá bạc lấy từ đâu?',
        traLoi:
          'App lấy bảng giá bạc Phú Quý (giabac.phuquygroup.vn), cập nhật như giá vàng. Bạc tính theo lượng (37,5 gram), nhập giao dịch theo lượng, kg hoặc gram đều được, app tự quy đổi; giá thỏi 1 kg được quy về đồng/lượng. Bạc của thương hiệu khác (Ancarat, DOJI...) thì chọn "Bạc khác" và tự nhập giá. Giá bạc thế giới (XAG) quy đổi giống vàng, so chênh lệch với giá bán ra bạc miếng/thỏi Phú Quý 999.',
      },
      {
        id: 'gia-tien-so',
        cauHoi: 'Tiền số tính giá và lãi/lỗ thế nào?',
        traLoi:
          'Giá tiền số lấy từ CoinGecko (giá USD trung bình các sàn, coi 1 USD = 1 USDT), kèm % thay đổi 24 giờ. Giao dịch tiền số nhập và tính theo USDT: đơn giá, phí, vốn, lãi/lỗ đều bằng USDT; có thể nhập tổng tiền đã trả thay cho đơn giá. Nếu sàn trừ phí bằng coin thì nhập số coin thực nhận. Tab Thị trường của màn Tiền số hiện bảng giá thị trường xếp theo vốn hoá (mỗi lần 50 coin, bấm "Xem thêm" để tải tiếp), gõ mã hoặc tên coin (vd. PEPE) để tìm nhanh; nhiều coin có thể trùng mã nên xem kỹ tên và hạng vốn hoá. Chạm 1 coin để xem chi tiết (biểu đồ giá, thông tin thị trường, phần bạn đang giữ). Muốn để mắt tới coin chưa mua thì bấm ☆ ở màn chi tiết hoặc nhấn giữ dòng coin ở bảng giá: coin vào danh sách Theo dõi (chip ★ Theo dõi ở tab Thị trường) (giá, % 24h, % 7 ngày, đồ thị 7 ngày; bấm Sửa để đổi thứ tự hoặc bỏ theo dõi). Khi ghi giao dịch, gõ tên hoặc mã vào ô Coin để chọn coin bất kỳ (chưa gõ thì gợi ý coin bạn đã giao dịch và 10 coin phổ biến). Danh mục tiền số tính bằng USDT, không quy đổi ra đồng. App không kết nối ví hay tài khoản sàn.',
      },
      {
        id: 'gia-the-gioi',
        cauHoi: 'Giá vàng thế giới quy đổi thế nào?',
        traLoi:
          'Giá vàng thế giới (XAU) tính bằng USD cho 1 ounce (31,1035 g), lấy từ gold-api.com; tỷ giá là giá bán USD của Vietcombank. Giá quy đổi = giá USD/oz × tỷ giá ÷ 31,1035 × 3,75 (gram/chỉ), chưa gồm thuế, phí nhập khẩu và gia công. Dòng chênh lệch so với giá bán ra vàng miếng SJC cho biết vàng trong nước đang đắt hơn thế giới bao nhiêu. Giá thế giới chỉ để tham khảo, không dùng tính lãi/lỗ danh mục. App lưu lại lịch sử giá thế giới và tỷ giá mỗi lần cập nhật.',
      },
      {
        id: 'gia-mua-vao',
        cauHoi: 'Vì sao vừa mua đã thấy lỗ?',
        traLoi:
          'Giá trị vàng đang giữ được tính theo giá tiệm mua vào, tức số tiền bạn thực sự nhận nếu bán hôm nay. Tiệm bán ra luôn cao hơn giá mua vào (thường 3–5%), nên ngay sau khi mua sẽ lỗ đúng khoản chênh lệch này. Khi giá mua vào vượt giá vốn bình quân của bạn thì bắt đầu có lãi.',
      },
      {
        id: 'gia-von-binh-quan',
        cauHoi: 'Giá vốn bình quân tính thế nào?',
        traLoi:
          'Mỗi loại vàng, bạc, coin tính riêng: giá vốn bình quân = tổng tiền đã mua (gồm phí) / tổng số chỉ. Ví dụ mua 2 chỉ giá 13 triệu rồi 3 chỉ giá 13,5 triệu thì vốn bình quân là 13,3 triệu/chỉ. Khi bán, phần vốn của số chỉ bán ra tính theo giá bình quân này, phần chênh lệch là lãi/lỗ đã chốt; giá vốn của số còn lại không đổi. Bạc tính tương tự theo lượng, tiền số theo số coin và USDT.',
        lienKet: {
          nhan: 'Mở danh mục vàng',
          manHinh: SCREENS_NAME.ASSET_PORTFOLIO,
          params: { loaiTaiSan: ELOAI_TAI_SAN.VANG },
        },
      },
    ],
  },
  {
    tieuDe: 'Dữ liệu & bảo mật',
    dsCauHoi: [
      {
        id: 'luu-o-dau',
        cauHoi: 'Dữ liệu của tôi được lưu ở đâu?',
        traLoi:
          'Toàn bộ dữ liệu chỉ lưu trên điện thoại này, app không có máy chủ và không gửi dữ liệu đi đâu. Vì vậy gỡ app hoặc mất máy là mất dữ liệu: hãy sao lưu định kỳ và cất file ở nơi an toàn như Google Drive, iCloud Drive.',
        lienKet: { nhan: 'Mở sao lưu & khôi phục', manHinh: SCREENS_NAME.BACKUP_RESTORE },
      },
      {
        id: 'doi-may',
        cauHoi: 'Đổi điện thoại thì chuyển dữ liệu thế nào?',
        traLoi:
          'Trên máy cũ, vào Sao lưu & khôi phục để tạo file sao lưu rồi lưu lên Google Drive, iCloud Drive hoặc gửi sang máy mới. Trên máy mới, cài app, vào cùng màn đó, chọn file để khôi phục. Cài đặt khoá vân tay không nằm trong file sao lưu, cần bật lại trên máy mới.',
        lienKet: { nhan: 'Mở sao lưu & khôi phục', manHinh: SCREENS_NAME.BACKUP_RESTORE },
      },
      {
        id: 'quen-mat-khau',
        cauHoi: 'Quên mật khẩu file sao lưu thì sao?',
        traLoi:
          'File sao lưu có mật khẩu được mã hoá AES-256, không có cách nào mở lại khi quên mật khẩu. Nếu máy hiện tại vẫn còn dữ liệu, hãy tạo một bản sao lưu mới với mật khẩu bạn nhớ.',
      },
    ],
  },
];

/**
 * Lịch sử phiên bản (màn Có gì mới), mới nhất trước. Phát hành bản mới => thêm phần tử vào ĐẦU
 * mảng, phienBan trùng VERSION_NAME
 */
export const LICH_SU_PHIEN_BAN: IPhienBan[] = [
  {
    phienBan: '1.0.0',
    ngay: '2026-12-10',
    moi: [
      'Quản lý nơi làm việc: nhiều vị trí trong cùng công ty, lịch sử lương, thưởng và thu nhập khác',
      'Timeline sự nghiệp tự tạo từ dữ liệu, thêm mốc riêng như chứng chỉ, khen thưởng, dự án',
      'Thống kê thu nhập theo năm và theo công ty',
      'Máy tính lương Gross ⇄ Net theo biểu thuế TNCN và mức giảm trừ mới nhất',
      'Bảo hiểm xã hội: sổ BHXH, thẻ BHYT, quá trình và mức đóng theo thời gian',
      'Kiểm tra quyền lợi BHXH: tháng đi làm chưa đóng, đóng dưới tối thiểu, đóng thấp so với lương',
      'Ước tính lương hưu, trợ cấp thất nghiệp và BHXH một lần',
      'Người phụ thuộc giảm trừ gia cảnh tính theo từng tháng',
      'Danh mục vàng: ghi các lần mua bán, giá vốn bình quân, lãi/lỗ theo giá vàng PNJ cập nhật tự động, kèm giá vàng thế giới quy đổi và chênh lệch với SJC',
      'Danh mục bạc theo giá Phú Quý (tính theo lượng, nhập được lượng/kg/gram), giá bạc thế giới, thẻ tổng tài sản đầu tư',
      'Danh mục tiền số theo USDT: bảng giá CoinGecko theo vốn hoá kèm % 24h, tìm theo mã coin, giao dịch được coin bất kỳ, nhập theo đơn giá hoặc tổng tiền',
      'Tab Đầu tư chỉ hiện danh mục bạn chọn, theo thứ tự bạn xếp; danh mục đang ẩn không tự lấy giá',
      'Khoá app bằng vân tay/mã PIN, che nội dung khi chuyển app',
      'Sao lưu & khôi phục dữ liệu, có thể đặt mật khẩu cho file',
      'Thông tin ứng dụng: có gì mới, nguồn dữ liệu, quyền riêng tư, góp ý và thông tin kỹ thuật để báo lỗi',
      'Giao diện sáng/tối',
    ],
  },
];
