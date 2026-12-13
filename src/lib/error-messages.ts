import type { SupportedLang } from '@/contracts/common.contract'

interface LocalizedEntry {
  vi: string
  en: string
}

const ERROR_DICTIONARY: Record<string, LocalizedEntry> = {
  'Error.NetworkOffline': {
    vi: 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.',
    en: 'Cannot reach the server. Please check your network connection.',
  },
  'Error.NotFoundRecord': {
    vi: 'Không tìm thấy bản ghi yêu cầu.',
    en: 'Requested record was not found.',
  },
  'Error.Forbidden': {
    vi: 'Bạn không có quyền thực hiện thao tác này.',
    en: 'You do not have permission to perform this action.',
  },
  'Error.UserNotActive': {
    vi: 'Tài khoản chưa được kích hoạt hoặc đang bị khóa.',
    en: 'Account is inactive or blocked.',
  },
  'Error.InvalidPassword': {
    vi: 'Email hoặc mật khẩu chưa chính xác.',
    en: 'Incorrect email or password.',
  },
  'Error.EmailAlreadyExists': {
    vi: 'Email này đã được đăng ký.',
    en: 'This email is already registered.',
  },
  'Error.EmailNotFound': {
    vi: 'Không tìm thấy tài khoản với email này.',
    en: 'No account found with this email.',
  },
  'Error.InvalidOTP': {
    vi: 'Mã OTP không chính xác.',
    en: 'Invalid OTP code.',
  },
  'Error.OTPExpired': {
    vi: 'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.',
    en: 'OTP code has expired. Please request a new code.',
  },
  'Error.InvalidTOTP': {
    vi: 'Mã xác thực 2FA không hợp lệ.',
    en: 'Invalid 2FA authenticator code.',
  },
  'Error.InvalidTOTPAndCode': {
    vi: 'Vui lòng nhập mã xác thực 2FA hoặc OTP email hợp lệ.',
    en: 'Please provide a valid 2FA or email OTP code.',
  },
  'Error.InvalidRefreshToken': {
    vi: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
    en: 'Session expired. Please sign in again.',
  },
  'Error.RefreshTokenRevoked': {
    vi: 'Phiên đăng nhập đã bị thu hồi. Vui lòng đăng nhập lại.',
    en: 'Session has been revoked. Please sign in again.',
  },
  'Error.GoogleEmailNotFound': {
    vi: 'Không lấy được email từ tài khoản Google.',
    en: 'Unable to read email from Google account.',
  },
  'Error.TOTPAlreadyEnabled': {
    vi: 'Xác thực 2 lớp (2FA) đã được bật.',
    en: 'Two-factor authentication is already enabled.',
  },
  'Error.TOTPNotEnabled': {
    vi: 'Xác thực 2 lớp (2FA) chưa được bật.',
    en: 'Two-factor authentication is not enabled.',
  },
  'Error.PasswordDoNotMatch': {
    vi: 'Mật khẩu xác nhận không khớp.',
    en: 'Passwords do not match.',
  },
  'Error.ProvideEitherTOTPOrCode': {
    vi: 'Chỉ cung cấp mã 2FA hoặc mã OTP email.',
    en: 'Provide either 2FA code or email OTP code.',
  },
  'Error.NotFoundSKU': {
    vi: 'Phiên bản sản phẩm không tồn tại hoặc đã ngừng bán.',
    en: 'This product variant is unavailable.',
  },
  'Error.NotFoundProduct': {
    vi: 'Không tìm thấy sản phẩm.',
    en: 'Product not found.',
  },
  'Error.NotFoundCartItem': {
    vi: 'Sản phẩm không còn trong giỏ hàng.',
    en: 'Item no longer exists in your cart.',
  },
  'Error.DifferentProductSKU': {
    vi: 'Chỉ có thể đổi biến thể trong cùng một sản phẩm.',
    en: 'Can only switch variants within the same product.',
  },
  'Error.OutOfStockSKU': {
    vi: 'Phiên bản này vừa hết hàng hoặc không đủ số lượng.',
    en: 'Selected variant is out of stock or insufficient quantity.',
  },
  'Error.InvalidQuantity': {
    vi: 'Số lượng đặt mua vượt quá tồn kho hiện có.',
    en: 'Quantity exceeds available stock.',
  },
  'Error.CannotAddOwnProductToCart': {
    vi: 'Bạn không thể tự thêm sản phẩm của gian hàng mình vào giỏ hàng.',
    en: 'You cannot add your own shop product to cart.',
  },
  'Error.OrderNotFound': {
    vi: 'Không tìm thấy đơn hàng.',
    en: 'Order not found.',
  },
  'Error.CannotOrderOwnProduct': {
    vi: 'Bạn không thể tự đặt mua sản phẩm của gian hàng mình.',
    en: 'You cannot place an order for your own shop product.',
  },
  'Error.ShopNotAvailable': {
    vi: 'Gian hàng hiện không khả dụng.',
    en: 'Shop is currently unavailable.',
  },
  'Error.SKUNotBelongToShop': {
    vi: 'Phiên bản sản phẩm không thuộc gian hàng đã chọn.',
    en: 'SKU does not belong to the selected shop.',
  },
  'Error.CannotCancelOrder': {
    vi: 'Chỉ có thể hủy đơn hàng khi đang ở trạng thái chờ thanh toán.',
    en: 'Orders can only be cancelled while awaiting payment.',
  },
  'Error.InvalidOrderStatusTransition': {
    vi: 'Không thể chuyển trạng thái đơn hàng không hợp lệ.',
    en: 'Invalid order status transition.',
  },
  'Error.PaymentNotFound': {
    vi: 'Không tìm thấy phiên thanh toán.',
    en: 'Payment session not found.',
  },
  'Error.InvalidPriceRange': {
    vi: 'Giá tối thiểu không được lớn hơn giá tối đa.',
    en: 'Minimum price cannot exceed maximum price.',
  },
  'Error.InvalidFileType': {
    vi: 'Định dạng tệp ảnh không được hỗ trợ.',
    en: 'Unsupported image file format.',
  },
  'Error.FilesRequired': {
    vi: 'Vui lòng chọn ít nhất một tệp ảnh.',
    en: 'Please select at least one image file.',
  },
  'Error.FileTooLarge': {
    vi: 'Kích thước ảnh vượt quá giới hạn 5MB.',
    en: 'Image size exceeds the 5MB limit.',
  },
  'Error.S3NotConfigured': {
    vi: 'Dịch vụ lưu trữ S3 chưa được cấu hình trên máy chủ.',
    en: 'S3 storage is not configured on the server.',
  },
  'Error.DuplicateShopInOrder': {
    vi: 'Không thể gửi trùng gian hàng trong cùng phiên đặt hàng.',
    en: 'Duplicate shop detected in checkout request.',
  },
  'Error.DuplicateCartItemIdInOrder': {
    vi: 'Có sản phẩm bị trùng lặp trong yêu cầu đặt hàng.',
    en: 'Duplicate cart item detected in checkout request.',
  },
  'Error.TooManyCartItemsInOrder': {
    vi: 'Số lượng sản phẩm vượt quá giới hạn tối đa cho một phiên đặt hàng.',
    en: 'Too many cart items in a single checkout session.',
  },
  'Error.OrderExpired': {
    vi: 'Phiên đặt hàng đã hết hạn thanh toán.',
    en: 'Order payment session has expired.',
  },
  'Error.PaymentExpired': {
    vi: 'Phiên thanh toán đã hết hạn.',
    en: 'Payment session has expired.',
  },
  'Error.UploadFailed': {
    vi: 'Tải ảnh lên thất bại. Vui lòng thử lại.',
    en: 'Image upload failed. Please try again.',
  },
  // Seller & Admin Domain Errors
  'Error.BrandAlreadyExists': {
    vi: 'Tên thương hiệu này đã tồn tại.',
    en: 'A brand with this name already exists.',
  },
  'Error.BrandTranslationAlreadyExists': {
    vi: 'Bản dịch thương hiệu cho ngôn ngữ này đã tồn tại.',
    en: 'Brand translation for this language already exists.',
  },
  'Error.CategoryCannotBeItsOwnParent': {
    vi: 'Danh mục không thể chọn chính nó làm danh mục cha.',
    en: 'A category cannot be its own parent.',
  },
  'Error.MaxCategoryDepthExceeded': {
    vi: 'Hệ thống chỉ hỗ trợ tối đa 2 cấp danh mục.',
    en: 'Maximum category depth (2 levels) exceeded.',
  },
  'Error.CategoryHasChildrenCannotHaveParent': {
    vi: 'Danh mục đã có danh mục con không thể chuyển thành danh mục con.',
    en: 'A category with child categories cannot be nested under a parent.',
  },
  'Error.CategoryTranslationAlreadyExists': {
    vi: 'Bản dịch danh mục cho ngôn ngữ này đã tồn tại.',
    en: 'Category translation for this language already exists.',
  },
  'Error.LanguageAlreadyExists': {
    vi: 'Mã ngôn ngữ này đã tồn tại trong hệ thống.',
    en: 'This language code already exists.',
  },
  'Error.PermissionAlreadyExists': {
    vi: 'Quyền truy cập với đường dẫn và phương thức này đã tồn tại.',
    en: 'A permission with this path and HTTP method already exists.',
  },
  'Error.ProductTranslationAlreadyExists': {
    vi: 'Bản dịch sản phẩm cho ngôn ngữ này đã tồn tại.',
    en: 'Product translation for this language already exists.',
  },
  'Error.InvalidVirtualPrice': {
    vi: 'Giá niêm yết gốc phải lớn hơn hoặc bằng giá bán thực tế.',
    en: 'Compare-at price must be greater than or equal to base price.',
  },
  'Error.DuplicateVariantValue': {
    vi: 'Tên nhóm biến thể không được trùng lặp.',
    en: 'Variant group names must be unique.',
  },
  'Error.DuplicateVariantOption': {
    vi: 'Giá trị tùy chọn trong cùng nhóm biến thể bị trùng lặp.',
    en: 'Duplicate option detected inside the same variant group.',
  },
  'Error.InvalidVariantOption': {
    vi: 'Tên tùy chọn biến thể không được chứa ký tự dấu gạch ngang (-).',
    en: 'Variant option labels cannot contain the hyphen (-) character.',
  },
  'Error.SKUsMismatchVariants': {
    vi: 'Danh sách SKU không khớp với tích tổ hợp các nhóm biến thể hiện tại.',
    en: 'SKU list does not match the Cartesian combinations of variants.',
  },
  'Error.DuplicateCategoryIds': {
    vi: 'Danh mục sản phẩm bị chọn trùng lặp.',
    en: 'Duplicate categories selected.',
  },
  'Error.SKUValueAlreadyExists': {
    vi: 'Giá trị SKU bị trùng lặp trong sản phẩm.',
    en: 'Duplicate SKU value detected in product.',
  },
  'Error.RoleAlreadyExists': {
    vi: 'Tên vai trò này đã tồn tại.',
    en: 'A role with this name already exists.',
  },
  'Error.ProhibitedActionOnBaseRole': {
    vi: 'Không được phép chỉnh sửa hoặc xóa vai trò hệ thống mặc định.',
    en: 'Modifying or deleting base system roles is prohibited.',
  },
  'Error.InvalidPermissionIds': {
    vi: 'Một hoặc nhiều quyền được chọn không hợp lệ hoặc đã bị xóa.',
    en: 'One or more selected permissions are invalid or deleted.',
  },
  'Error.UserAlreadyExists': {
    vi: 'Email người dùng này đã tồn tại trong hệ thống.',
    en: 'A user with this email already exists.',
  },
  'Error.CannotUpdateOrDeleteYourself': {
    vi: 'Bạn không thể tự sửa hoặc xóa tài khoản quản trị của chính mình tại đây.',
    en: 'You cannot update or delete your own admin account here.',
  },
  'Error.RoleNotFound': {
    vi: 'Vai trò đã chọn không tồn tại.',
    en: 'Selected role was not found.',
  },
}

export function translateErrorMessage(rawMessage: string | undefined | null, lang: SupportedLang = 'vi'): string {
  if (!rawMessage) {
    return lang === 'vi' ? 'Đã xảy ra lỗi không xác định.' : 'An unexpected error occurred.'
  }
  const hit = ERROR_DICTIONARY[rawMessage]
  if (hit) {
    return hit[lang]
  }
  return rawMessage
}
